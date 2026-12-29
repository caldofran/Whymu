"""Inspect BodyParts3D 4.0 IS-A meshes offline, without extracting the archive."""

import argparse
import hashlib
import math
from collections import defaultdict
from pathlib import Path
from zipfile import BadZipFile, ZipFile


# FMA concepts and element IDs from the official isa_element_parts.txt.
# The OBJ group name "grp1" repeats across files and cannot identify a part.
ARM = {
    "arm.right.humerus": ("FMA23130", "FJ3368"),
    "arm.right.radius": ("FMA23464", "FJ3349"),
    "arm.right.ulna": ("FMA23467", "FJ3391"),
    "arm.right.biceps.short": ("FMA37684", "FJ1512"),
    "arm.right.biceps.long": ("FMA37686", "FJ1478"),
    "arm.right.triceps.medial": ("FMA37695", "FJ1480"),
    "arm.right.triceps.lateral": ("FMA37697", "FJ1477"),
    "arm.right.triceps.long": ("FMA37699", "FJ1479"),
}


def component_sizes(neighbors):
    """Count distinct XYZ positions per connected component, largest first."""
    sizes = []
    unseen = set(neighbors)
    while unseen:
        stack = [unseen.pop()]
        size = 0
        while stack:
            size += 1
            adjacent = neighbors[stack.pop()] & unseen
            unseen.difference_update(adjacent)
            stack.extend(adjacent)
        sizes.append(size)
    return sorted(sizes, reverse=True)


def inspect_mesh(archive, concept, element, *, topology=True):
    member = archive.getinfo(f"isa_BP3D_4.0_obj_99/{element}.obj")
    header = {}
    vertices = normals = faces = 0
    low, high = math.inf, -math.inf
    positions = []
    neighbors = defaultdict(set)
    with archive.open(member) as obj:
        for line in obj:
            if line.startswith(b"#"):
                key, _, value = line[1:].decode().partition(":")
                header[key.strip()] = value.strip()
            elif line.startswith(b"v "):
                x, y, z = map(float, line.split()[1:])
                if not all(map(math.isfinite, (x, y, z))):
                    raise ValueError(f"{element} contains an invalid vertex")
                low, high = min(low, z), max(high, z)
                if topology:
                    positions.append((x, y, z))
                vertices += 1
            elif line.startswith(b"vn "):
                normals += 1
            elif line.startswith(b"f "):
                # This release uses positive v//vn references and triangles.
                corners = line.split()[1:]
                if len(corners) != 3:
                    raise ValueError(f"{element} contains a non-triangle face")
                triangle = []
                for corner in corners:
                    v, n = map(int, corner.split(b"//"))
                    if not (1 <= v <= vertices and 1 <= n <= normals):
                        raise ValueError(f"{element} contains an invalid index")
                    if topology:
                        triangle.append(positions[v - 1])
                # Connect vertices at identical coordinates across normal seams.
                for point in triangle:
                    neighbors[point].update(triangle)
                faces += 1
    if header.get("File ID") != element or header.get("Concept ID") != concept:
        raise ValueError(f"{element} does not match the expected {concept}")
    if not faces:
        raise ValueError(f"{element} has no faces")
    sizes = component_sizes(neighbors) if topology else "skipped"
    print(f"{concept} {element}  {vertices:>7}  {faces:>9}  {member.file_size:>9}  "
          f"{high-low:>8.1f}  {header['English name']}  {sizes}")
    return vertices, faces, member.file_size


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path, help="isa_BP3D_4.0_obj_99.zip")
    args = parser.parse_args()
    try:
        with args.archive.open("rb") as source:
            digest = hashlib.sha256()
            for block in iter(lambda: source.read(1024 * 1024), b""):
                digest.update(block)
            print("SHA-256", digest.hexdigest())
        with ZipFile(args.archive) as archive:
            print("Structure                 Concept  File    Vertices  Triangles  OBJ bytes    Z (mm)  "
                  "Source name and unique XYZ counts per connected component")
            rows = []
            for part, ids in ARM.items():
                print(f"{part:<25}", end=" ")
                rows.append(inspect_mesh(archive, *ids))
            vertices, faces, size = map(sum, zip(*rows))
            print(f"Arm total  {vertices} vertices, {faces} triangles, {size} bytes")
            # This surface spans the body. It is not a selectable arm layer.
            print(f"{'Excluded body surface':<25}", end=" ")
            inspect_mesh(archive, "FMA7163", "FJ2810", topology=False)
    except (OSError, KeyError, ValueError, BadZipFile) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
