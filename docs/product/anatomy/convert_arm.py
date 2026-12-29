"""Build the isolated RealityKit arm sample from the reviewed BodyParts3D ZIP.

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution
4.0 International. https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
Changes include welding, removing disconnected fragments and transforming axes,
origin and units. The illustrative outer shell is authored for this study.
"""

import argparse
from collections import defaultdict
from hashlib import sha256
import json
import math
from pathlib import Path
from zipfile import ZipFile

from inspect_arm import ARM


SOURCE_SHA256 = "ac7d9ab0b3d75b4c75445f0f39e3782f309bbb321d2191f449773107ae504793"


def read_part(archive, element):
    """Weld equal XYZs across source normal seams and keep the largest island."""
    lookup = {}
    indices = []
    neighbors = defaultdict(set)
    faces = []
    with archive.open(f"isa_BP3D_4.0_obj_99/{element}.obj") as obj:
        for line in obj:
            if line.startswith(b"v "):
                x, y, z = map(float, line.split()[1:])
                indices.append(lookup.setdefault((x, z, -y), len(lookup)))
            elif line.startswith(b"f "):
                face = tuple(indices[int(token.split(b"/")[0])-1] for token in line.split()[1:])
                faces.append(face)
                for index in face:
                    neighbors[index].update(face)

    islands = []
    unseen = set(neighbors)
    while unseen:
        pending = [unseen.pop()]
        island = set()
        while pending:
            index = pending.pop()
            island.add(index)
            adjacent = neighbors[index] & unseen
            unseen.difference_update(adjacent)
            pending.extend(adjacent)
        islands.append(island)
    keep = max(islands, key=len)
    remap = {index: new for new, index in enumerate(sorted(keep))}
    return (
        [point for point, index in lookup.items() if index in keep],
        [tuple(remap[i] for i in face) for face in faces if face[0] in keep],
    )


# Hand-drawn cross sections fitted around the eight centered meshes in mm.
# Each row is height, center X and Z, radius X and Z. This is a placeholder
# for the surface control. No full-body geometry enters the conversion.
PROFILE = [
    (-293, -49, 42, 0, 0),
    (-290, -49, 42, 20, 15),
    (-280, -49, 42, 32, 23),
    (-258, -48, 41, 34, 24),
    (-223, -42, 34, 32, 23),
    (-184, -35, 23, 33, 27),
    (-124, -28, 10, 41, 37),
    (-81, -20, 0, 43, 41),
    (-49, -10, -5, 39, 36),
    (-25, -3, -9, 41, 37),
    (7, 4, -10, 38, 40),
    (53, 11, -9, 42, 52),
    (106, 16, -9, 44, 57),
    (148, 23, -8, 41, 52),
    (177, 31, -7, 41, 44),
    (205, 43, -3, 44, 43),
    (238, 45, 6, 48, 45),
    (266, 45, 7, 43, 38),
    (286, 45, 7, 29, 26),
    (296, 45, 7, 12, 11),
    (297, 45, 7, 0, 0),
]
SIDES = 36


def skin():
    # Round off each change in contour by cutting corners twice.
    rings = PROFILE
    for _ in range(2):
        rounded = [rings[0]]
        for a, b in zip(rings, rings[1:]):
            for t in (0.25, 0.75):
                rounded.append(tuple((1-t)*u + t*v for u, v in zip(a, b)))
        rings = [*rounded, rings[-1]]
    bottom, top = rings[0], rings[-1]
    points = [(bottom[1], bottom[0], bottom[2])]
    faces = []
    for height, x, z, rx, rz in rings[1:-1]:
        start = len(points)
        for i in range(SIDES):
            angle = math.tau*i/SIDES
            points.append((x + rx*math.cos(angle), height, z + rz*math.sin(angle)))
            a, b = start + i, start + (i+1) % SIDES
            if start == 1:
                faces.append((0, a, b))
            else:
                faces.extend(((a-SIDES, a, b-SIDES), (b-SIDES, a, b)))
    tip = len(points)
    points.append((top[1], top[0], top[2]))
    for i in range(SIDES):
        faces.append((tip, tip-SIDES+(i+1) % SIDES, tip-SIDES+i))
    return points, faces


def convert(source):
    with source.open("rb") as stream:
        digest = sha256()
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    if digest.hexdigest() != SOURCE_SHA256:
        raise ValueError("Expected the reviewed BodyParts3D 4.0 IS-A archive")
    with ZipFile(source) as archive:
        parts = {key: read_part(archive, element) for key, (_, element) in ARM.items()}
    # Preserve the registration of all layers, including the two forearm bones.
    axes = zip(*(point for points, _ in parts.values() for point in points))
    center = [(min(axis) + max(axis))/2 for axis in axes]
    result = []
    parts["arm.right.skin"] = skin()
    for key, (points, faces) in parts.items():
        origin = (0, 0, 0) if key == "arm.right.skin" else center
        result.append({
            "id": key,
            "positions": [round((v-offset)/1000, 8) for p in points for v, offset in zip(p, origin)],
            "indices": [index for face in faces for index in face],
        })
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.archive.resolve() == args.output.resolve():
        parser.error("Choose an output path separate from the source archive")
    try:
        meshes = convert(args.archive)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    args.output.parent.mkdir(exist_ok=True, parents=True)
    args.output.write_text(json.dumps(meshes, separators=(",", ":"), allow_nan=False) + "\n")
