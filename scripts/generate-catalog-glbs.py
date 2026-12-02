#!/usr/bin/env python3
"""Generate the original, procedural Halo catalogue GLBs from parametric geometry.

Requires: python -m pip install trimesh numpy
Run from the project root: python scripts/generate-catalog-glbs.py
These are illustrative geometry derived from the supplied product photographs, not scans.
"""
from pathlib import Path
import math
import trimesh
import numpy as np

OUT = Path('public/models')
OUT.mkdir(parents=True, exist_ok=True)

MATS = {
    'black': [34, 37, 41, 255], 'dark': [20, 23, 27, 255], 'rubber': [12, 14, 17, 255],
    'white': [232, 231, 226, 255], 'silver': [177, 184, 190, 255], 'steel': [103, 112, 121, 255],
    'gold': [177, 139, 66, 255], 'glass': [17, 29, 43, 255], 'blue': [30, 130, 190, 255],
    'mesh': [40, 45, 51, 255], 'grey': [83, 89, 96, 255],
}

def material(key, metal=0.0, rough=0.4):
    return trimesh.visual.material.PBRMaterial(
        name=key, baseColorFactor=MATS[key], metallicFactor=metal, roughnessFactor=rough
    )

def box(extents, pos, mat, name, bevel_hint=False):
    m = trimesh.creation.box(extents=extents)
    m.apply_translation(pos)
    m.visual = trimesh.visual.TextureVisuals(material=material(*mat))
    return m

def cyl(radius, height, pos, mat, name, axis='z', sections=48):
    m = trimesh.creation.cylinder(radius=radius, height=height, sections=sections)
    if axis == 'x': m.apply_transform(trimesh.transformations.rotation_matrix(math.pi/2, [0,1,0]))
    elif axis == 'y': m.apply_transform(trimesh.transformations.rotation_matrix(math.pi/2, [1,0,0]))
    m.apply_translation(pos)
    m.visual = trimesh.visual.TextureVisuals(material=material(*mat))
    return m

def sphere(radius, pos, mat, name, scale=(1,1,1)):
    m = trimesh.creation.icosphere(subdivisions=2, radius=radius)
    m.apply_scale(scale); m.apply_translation(pos)
    m.visual = trimesh.visual.TextureVisuals(material=material(*mat))
    return m

def torus(major, minor, pos, mat, name, axis='z'):
    m = trimesh.creation.torus(major_radius=major, minor_radius=minor, major_sections=64, minor_sections=12)
    if axis == 'x': m.apply_transform(trimesh.transformations.rotation_matrix(math.pi/2, [0,1,0]))
    elif axis == 'y': m.apply_transform(trimesh.transformations.rotation_matrix(math.pi/2, [1,0,0]))
    m.apply_translation(pos); m.visual = trimesh.visual.TextureVisuals(material=material(*mat))
    return m

def tube(points, radius, mat, name, closed=False):
    """Create a smooth low-poly swept tube along a 3D polyline."""
    points = np.asarray(points, dtype=float)
    vertices=[]
    ring_size=10
    for i, point in enumerate(points):
        if closed:
            tangent = points[(i+1) % len(points)] - points[(i-1) % len(points)]
        elif i == 0:
            tangent = points[1] - points[0]
        elif i == len(points)-1:
            tangent = points[-1] - points[-2]
        else:
            tangent = points[i+1] - points[i-1]
        tangent = tangent / max(np.linalg.norm(tangent), 1e-9)
        reference = np.array([0.0, 0.0, 1.0]) if abs(tangent[2]) < 0.9 else np.array([0.0, 1.0, 0.0])
        u = np.cross(tangent, reference); u /= max(np.linalg.norm(u), 1e-9)
        v = np.cross(tangent, u); v /= max(np.linalg.norm(v), 1e-9)
        for j in range(ring_size):
            angle = 2 * math.pi * j / ring_size
            vertices.append(point + radius * (math.cos(angle)*u + math.sin(angle)*v))
    faces=[]
    ring_count=len(points)
    links=ring_count if closed else ring_count-1
    for i in range(links):
        ni=(i+1) % ring_count
        for j in range(ring_size):
            nj=(j+1) % ring_size
            a=i*ring_size+j; b=i*ring_size+nj
            c=ni*ring_size+nj; d=ni*ring_size+j
            faces.extend([(a,b,d),(b,c,d)])
    if not closed:
        base=(ring_count-1)*ring_size
        for j in range(1, ring_size-1):
            faces.append((0, j+1, j))
            faces.append((base, base+j, base+j+1))
    mesh=trimesh.Trimesh(vertices=np.asarray(vertices), faces=np.asarray(faces), process=True)
    mesh.visual=trimesh.visual.TextureVisuals(material=material(*mat))
    return mesh

def scene(): return trimesh.Scene()
def add(s, name, geom): s.add_geometry(geom, geom_name=name, node_name=name)
def export(s, filename):
    path=OUT/filename
    s.export(path, file_type='glb')
    print(f'{path}: {path.stat().st_size/1024:.1f} KiB')

# Power bank: slim rounded-rectangle visual body, attached cable and two connector ends.
s=scene()
add(s,'body',box((2.65,1.02,.28),(0,0,0),('black',.42,.3),'body'))
add(s,'edge_trim',box((2.58,.98,.055),(0,0,-.145),('steel',.72,.28),'edge_trim'))
add(s,'status_leds',box((.28,.035,.012),(-.88,-.12,.146),('blue',.25,.24),'status_leds'))
add(s,'cable',tube([(.95,-.12,.05),(1.18,-.42,.05),(1.48,-.58,.05),(1.58,-.28,.05),(1.55,.15,.05)],.045,('rubber',0,.65),'cable'))
add(s,'cable_connector',box((.24,.12,.08),(1.55,.23,.05),('silver',.85,.22),'cable_connector'))
export(s,'power-bank.glb')

# USB wall charger with rounded-ish shell, two cylindrical round pins and output port.
s=scene()
add(s,'charger',box((1.35,1.18,.82),(0,0,0),('white',.04,.25),'charger'))
add(s,'pins',cyl(.105,.72,(-.25,.89,0),('silver',.82,.2),'pins','y',32))
# second pin is a distinct node so it can separate independently
add(s,'pin_right',cyl(.105,.72,(.25,.89,0),('silver',.82,.2),'pin_right','y',32))
add(s,'usb_port',box((.34,.15,.018),(0,0,.418),('steel',.65,.3),'usb_port'))
add(s,'port_insert',box((.23,.07,.012),(0,0,.431),('dark',.25,.38),'port_insert'))
export(s,'usb-charger.glb')

# USB drive: elongated black casing, separate cap, connector tongue and metal shell.
s=scene()
add(s,'body',box((1.7,.48,.31),(-.18,0,0),('black',.48,.28),'body'))
add(s,'cap',box((.46,.53,.34),(-1.12,0,0),('dark',.28,.34),'cap'))
add(s,'connector',box((.48,.32,.075),(.92,0,0),('silver',.9,.2),'connector'))
add(s,'connector_tip',box((.13,.28,.055),(1.22,0,0),('gold',.82,.24),'connector_tip'))
add(s,'loop',torus(.19,.045,(-1.35,0,.02),('steel',.72,.28),'loop','z'))
export(s,'usb-drive.glb')

# Two neatly coiled black cables, each with a separate tie and metal-ended plugs.
s=scene()
for idx, cx in enumerate([-.78,.78],1):
    pts=[]
    for i in range(40):
        a=2*math.pi*i/40
        pts.append((cx+.58*math.cos(a),.02+.72*math.sin(a),.02))
    add(s,f'cable_{"one" if idx==1 else "two"}',tube(pts,.045,('rubber',0,.62),f'cable_{idx}',True))
    add(s,f'tie_{"one" if idx==1 else "two"}',box((.22,.12,.11),(cx,.02,.08),('grey',.08,.6),f'tie_{idx}'))
    add(s,f'connector_{"one" if idx==1 else "two"}',box((.28,.13,.12),(cx+.57,.02,.02),('silver',.78,.25),f'plug_{idx}'))
    add(s,f'connector_tip_{"one" if idx==1 else "two"}',box((.12,.09,.08),(cx+.75,.02,.02),('gold',.85,.22),f'tip_{idx}'))
export(s,'usb-cables.glb')

# Earbuds: open charging case, lid, two separated sculpted buds and ear tips.
s=scene()
add(s,'case',box((1.8,.68,.9),(0,-.18,0),('black',.28,.27),'case'))
add(s,'case_lid',box((1.78,.16,.86),(0,.25,0),('black',.24,.25),'case_lid'))
for side,x in [('l',-.48),('r',.48)]:
    add(s,f'bud_{side}',sphere(.25,(x,.72,.05),('black',.22,.24),f'bud_{side}',(.72,1.18,.8)))
    add(s,f'stem_{side}',box((.15,.48,.16),(x,.45,.12),('silver',.58,.28),f'stem_{side}'))
    add(s,f'tip_{side}',sphere(.11,(x,.83,.27),('rubber',0,.72),f'tip_{side}',(1,1,.72)))
add(s,'case_indicator',sphere(.035,(0,-.12,.46),('blue',.2,.25),'case_indicator'))
export(s,'aero-earbuds.glb')

# Speaker: horizontal fabric cylinder, end caps, front control strip and buttons.
s=scene()
add(s,'body',cyl(.62,2.75,(0,0,0),('mesh',.04,.82),'body','x',64))
add(s,'endcap_l',cyl(.59,.13,(-1.39,0,0),('dark',.18,.36),'endcap_l','x',64))
add(s,'endcap_r',cyl(.59,.13,(1.39,0,0),('dark',.18,.36),'endcap_r','x',64))
add(s,'grille_l',cyl(.48,.035,(-1.47,0,0),('steel',.45,.5),'grille_l','x',48))
add(s,'grille_r',cyl(.48,.035,(1.47,0,0),('steel',.45,.5),'grille_r','x',48))
add(s,'control_panel',box((.76,.1,.22),(0,.61,.02),('dark',.22,.3),'control_panel'))
for i,x in enumerate([-.24,0,.24],1): add(s,f'button_{i}',cyl(.07,.055,(x,.69,.02),('silver',.7,.24),f'button_{i}','z',24))
export(s,'sonora-speaker.glb')

# Smartwatch: layered round case, glass display, gold bezel/crown, two-piece metal bracelet.
s=scene()
add(s,'strap_top',box((.64,.92,.16),(0,1.12,0),('steel',.78,.26),'strap_top'))
add(s,'strap_bottom',box((.64,.92,.16),(0,-1.12,0),('steel',.78,.26),'strap_bottom'))
add(s,'case',cyl(.77,.3,(0,0,0),('dark',.72,.22),'case','z',64))
add(s,'bezel',torus(.69,.075,(0,0,.18),('gold',.86,.2),'bezel','z'))
add(s,'display',cyl(.625,.045,(0,0,.19),('glass',.22,.12),'display','z',64))
add(s,'dial',cyl(.55,.018,(0,0,.225),('dark',.18,.32),'dial','z',64))
add(s,'watch_hand_hour',box((.055,.31,.025),(-.08,.13,.255),('gold',.86,.2),'watch_hand_hour'))
add(s,'watch_hand_minute',box((.035,.43,.025),(.11,.18,.26),('silver',.82,.22),'watch_hand_minute'))
add(s,'watch_hand_second',box((.014,.47,.018),(.02,.19,.275),('gold',.9,.18),'watch_hand_second'))
for label, x, y in [('left',-.27,0),('right',.27,0),('bottom',0,-.28)]:
    add(s,f'subdial_{label}',torus(.105,.012,(x,y,.25),('gold',.82,.24),f'subdial_{label}','z'))
    add(s,f'subdial_hand_{label}',box((.018,.12,.012),(x,y+.025,.265),('silver',.78,.22),f'subdial_hand_{label}'))
add(s,'crown',cyl(.13,.22,(.83,.16,.02),('gold',.88,.22),'crown','x',32))
add(s,'button_top',cyl(.075,.16,(.8,-.18,.02),('gold',.82,.25),'button_top','x',24))
add(s,'button_bottom',cyl(.075,.16,(.8,-.38,.02),('gold',.82,.25),'button_bottom','x',24))
# Decorative hour indices are separate named nodes; visual detail only.
for i in range(12):
    a=2*math.pi*i/12
    add(s,f'index_{i:02d}',box((.035,.105,.018),(.51*math.sin(a),.51*math.cos(a),.22),('gold',.78,.24),f'index_{i}'))
export(s,'pulse-watch.glb')

# Headphones: AR companion asset for the procedural hero story.
# The main story keeps its existing React geometry; this GLB supplies AR/mobile viewing.
s=scene()
arch=[]
for i in range(33):
    a=math.pi * i / 32
    arch.append((-1.05 + 2.1 * i / 32, 0.18 + 1.18 * math.sin(a), 0))
add(s,'headband',tube(arch,.075,('steel',.72,.28),'headband'))
for side,x in [('l',-1.05),('r',1.05)]:
    add(s,f'yoke_{side}',box((.13,.46,.18),(x,.32,0),('steel',.82,.24),f'yoke_{side}'))
    add(s,f'cup_{side}',cyl(.54,.3,(x,0,0),('black',.42,.3),f'cup_{side}','x',48))
    add(s,f'cushion_{side}',torus(.43,.12,(x + (-.17 if side == 'l' else .17),0,0),('rubber',0,.82),f'cushion_{side}','x'))
    add(s,f'driver_{side}',cyl(.31,.08,(x + (-.2 if side == 'l' else .2),0,0),('mesh',.35,.5),f'driver_{side}','x',40))
    add(s,f'logo_{side}',cyl(.15,.025,(x + (-.18 if side == 'l' else .18),0,0),('silver',.8,.22),f'logo_{side}','x',32))
export(s,'halo-headphones.glb')
