#!/usr/bin/env python3
"""Create lower-poly catalogue GLBs by deterministic vertex clustering.
Run after generate-catalog-glbs.py. No external simplifier is required.
"""
from pathlib import Path
import numpy as np
import trimesh

ROOT = Path('public/models')
FILES = [p for p in ROOT.glob('*.glb') if not p.name.endswith('.mobile.glb')]

def cluster(mesh, cell):
    if len(mesh.faces) < 8: return mesh.copy()
    keys = np.floor(mesh.vertices / cell + 0.5).astype(np.int64)
    _, inverse = np.unique(keys, axis=0, return_inverse=True)
    counts = np.bincount(inverse)
    vertices = np.zeros((len(counts), 3), dtype=float)
    np.add.at(vertices, inverse, mesh.vertices)
    vertices /= counts[:, None]
    faces = inverse[mesh.faces]
    valid = (faces[:,0] != faces[:,1]) & (faces[:,1] != faces[:,2]) & (faces[:,2] != faces[:,0])
    faces = faces[valid]
    if len(faces):
        canonical = np.sort(faces, axis=1)
        _, unique = np.unique(canonical, axis=0, return_index=True)
        faces = faces[np.sort(unique)]
    if len(faces) < 4: return mesh.copy()
    return trimesh.Trimesh(vertices=vertices, faces=faces, visual=mesh.visual.copy(), process=False)

def simplify(mesh, target):
    if len(mesh.faces) <= target: return mesh.copy()
    extent = max(float(np.linalg.norm(mesh.extents)), 1e-4)
    best = mesh.copy()
    for factor in np.geomspace(0.008, 0.5, 28):
        candidate = cluster(mesh, extent * float(factor))
        if len(candidate.faces) >= 4 and len(candidate.faces) < len(best.faces): best = candidate
        if len(candidate.faces) <= target: return candidate
    return best

for source in FILES:
    scene = trimesh.load(source, force='scene')
    nodes = list(scene.graph.nodes_geometry)
    desktop_faces = sum(len(scene.geometry[scene.graph[node][1]].faces) for node in nodes)
    target = max(4, int(desktop_faces * 0.58))
    mobile = trimesh.Scene()
    for node in nodes:
        transform, geometry_name = scene.graph[node]
        geom = scene.geometry[geometry_name].copy()
        if isinstance(geom, trimesh.Trimesh):
            geom.apply_transform(transform)
            share = max(4, int(len(geom.faces) * 0.48))
            geom = simplify(geom, share)
            mobile.add_geometry(geom, geom_name=f'{geometry_name}_mobile', node_name=node)
    output = source.with_name(source.stem + '.mobile.glb')
    mobile.export(output, file_type='glb')
    result = trimesh.load(output, force='scene')
    mobile_faces = sum(len(g.faces) for g in result.geometry.values() if isinstance(g, trimesh.Trimesh))
    print(f'{source.name}: {desktop_faces} -> {mobile_faces} triangles ({mobile_faces / max(desktop_faces, 1):.0%})')
    if mobile_faces > desktop_faces * 0.5:
        raise SystemExit(f'{output.name} did not meet the <=50% triangle budget')
