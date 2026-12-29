"""Check the generated RealityKit arm without downloading source data."""

import json
import math
import unittest
from bisect import bisect_right
from collections import Counter, defaultdict
from pathlib import Path

from convert_arm import SIDES
from inspect_arm import ARM, component_sizes


def triples(values):
    if len(values) % 3:
        raise ValueError("Expected complete XYZ or index triples")
    return list(zip(values[::3], values[1::3], values[2::3]))


ASSET = Path(__file__).resolve().parents[3] / "Apps/iOS/AnatomyLab/Arm.json"
PARTS = json.loads(ASSET.read_text())


class ConvertedArm(unittest.TestCase):
    def test_part_ids_and_registration(self):
        self.assertCountEqual([part["id"] for part in PARTS], [*ARM, "arm.right.skin"])
        points = [p for part in PARTS if part["id"] in ARM for p in triples(part["positions"])]
        for axis, extent in zip(zip(*points), (0.144844, 0.534247, 0.1081485)):
            self.assertAlmostEqual(max(axis), extent / 2)
            self.assertAlmostEqual(min(axis), -extent / 2)

    def test_closed_connected_outward_meshes(self):
        for part in PARTS:
            with self.subTest(part=part["id"]):
                points = triples(part["positions"])
                self.assertEqual(len(set(points)), len(points))
                edges = Counter()
                neighbors = defaultdict(set)
                volume = 0
                for a, b, c in triples(part["indices"]):
                    for i, j in ((a, b), (b, c), (c, a)):
                        self.assertTrue(0 <= i < len(points) and i != j)
                        neighbors[i].add(j)
                        edges[i, j] += 1
                    (x, y, z), (u, v, w), (i, j, k) = points[a], points[b], points[c]
                    volume += x*(v*k-w*j) + y*(w*i-u*k) + z*(u*j-v*i)
                self.assertTrue(all(n == 1 and edges[j, i] == 1 for (i, j), n in edges.items()))
                self.assertGreater(volume, 0)
                self.assertEqual(component_sizes(neighbors), [len(points)])

    def test_shell_encloses_the_rest_pose(self):
        shell = next(part for part in PARTS if part["id"] == "arm.right.skin")
        points = triples(shell["positions"])[1:-1]  # Omit the cap tips.
        rings = []
        for start in range(0, len(points), SIDES):
            xs, ys, zs = zip(*points[start:start + SIDES])
            rings.append((ys[0], (max(xs)+min(xs))/2, (max(zs)+min(zs))/2,
                          (max(xs)-min(xs))/2, (max(zs)-min(zs))/2))
        heights = [ring[0] for ring in rings]
        # Between rings an ellipse using the smaller of each pair of radii,
        # inset by the polygon apothem factor, lies inside the faceted shell.
        # Check both ends of each edge segment clipped to this convex volume.
        for part in PARTS:
            if part["id"] not in ARM:
                continue
            vertices = triples(part["positions"])
            for a, b, c in triples(part["indices"]):
                for i, j in ((a, b), (b, c), (c, a)):
                    p, q = sorted((vertices[i], vertices[j]), key=lambda v: v[1])
                    self.assertTrue(heights[0] < p[1] <= q[1] < heights[-1])
                    for k in range(bisect_right(heights, p[1]), bisect_right(heights, q[1]) + 1):
                        low, high = rings[k-1], rings[k]
                        rx, rz = min(low[3], high[3]), min(low[4], high[4])
                        for height in (max(p[1], low[0]), min(q[1], high[0])):
                            t = (height-low[0])/(high[0]-low[0])
                            u = (height-p[1])/(q[1]-p[1]) if q[1] > p[1] else 0
                            x, z = ((1-u)*p[d] + u*q[d] for d in (0, 2))
                            cx, cz = ((1-t)*low[d] + t*high[d] for d in (1, 2))
                            self.assertLess(math.hypot((x-cx)/rx, (z-cz)/rz),
                                            math.cos(math.pi/SIDES), part["id"])


if __name__ == "__main__":
    unittest.main()
