import bpy,math,random,numpy as np
from PIL import Image
T='assets/rb/Assets/Avatars/Adults/Male_Adult_20/Textures/'
# recolour: brown hoodie -> orange, jeans -> navy
im=np.array(Image.open(T+'m027_body_color.tga').convert('RGB').resize((1024,1024))).astype(float)
L=im.mean(2,keepdims=True)
r,g,b=im[...,0],im[...,1],im[...,2]
yy,xx=np.mgrid[0:1024,0:1024]
brown=(r>g+3)&(g>=b-3)&(r<150)&(L[...,0]>8)
jeans=(yy<485)&((xx<300)|(xx>715))&(L[...,0]>8)
im[brown]=np.clip(L[brown]/52*np.array([238,112,22]),0,255)
im[jeans]=np.clip(L[jeans]/45*np.array([34,52,100]),0,255)
Image.fromarray(im.astype(np.uint8)).save('web/poof_body.jpg',quality=92)
Image.open(T+'m027_head_color.tga').convert('RGB').resize((1024,1024)).save('web/poof_head.jpg',quality=92)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,col,rough=.5,metal=0,emit=0):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if emit:
        p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=emit
    return m
def export(path):
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
# cloud hair (unit: metres, origin at crown)
reset();random.seed(4)
mb=bpy.data.metaballs.new('h');o=bpy.data.objects.new('h',mb);bpy.context.collection.objects.link(o)
mb.resolution=.006
def ball(p,r):
    e=mb.elements.new();e.co=p;e.radius=r*1.55
for x,y,z,r in [(0,0,.01,.08),(0,.05,-.01,.075)]:
    ball((x,y,z),r)
for i in range(30):
    th=i*2.4;u=(i+.5)/30;ph=math.acos(1-u*1.05)
    ball((.095*math.sin(ph)*math.cos(th),.09*math.sin(ph)*math.sin(th)+.012,.072*math.cos(ph)-.002),.031+.008*random.random())
ball((.015,-.05,.085),.035)
bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.convert(target='MESH')
h=bpy.context.object;h.data.materials.clear();h.data.materials.append(mat('cloud',(.92,.93,.96),.95,emit=.12))
bpy.ops.object.shade_smooth();export('web/hair.glb')
# cars (Blender x = forward, z = up)
def box(n,sx,sy,sz,loc,m,bev=.1,taper=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n
    for v in o.data.vertices:
        v.co.x*=sx;v.co.y*=sy;v.co.z*=sz
        if taper and v.co.z>0: v.co.x=v.co.x*taper[0]+taper[1];v.co.y*=.86
    o.data.materials.append(m)
    if bev:
        md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=4
        for p in o.data.polygons:p.use_smooth=True
    return o
def cyl(n,r,d,loc,m):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=(math.pi/2,0,0),vertices=40)
    o=bpy.context.object;o.name=n;o.data.materials.append(m);return o
for name,col in [('red',(.6,.02,.02)),('blue',(.02,.12,.55)),('yellow',(.85,.55,.02)),('white',(.75,.76,.78)),('green',(.02,.3,.12))]:
    reset()
    paint=mat('paint',col,.25,.45);glass=mat('glass',(.015,.025,.035),.05,.6);black=mat('tyre',(.012,.012,.012),.85);chrome=mat('chrome',(.7,.72,.75),.2,1)
    box('body',4.3,1.85,.62,(0,0,.68),paint,.22)
    box('cabin',2.5,1.72,.62,(-.25,0,1.27),glass,.14,taper=(.62,-.1))
    box('roof',1.42,1.46,.09,(-.36,0,1.6),paint,.04)
    box('skirt',4.1,1.88,.16,(0,0,.4),black,.05)
    for s in (-1,1):
        box('head',.08,.42,.14,(2.14,s*.58,.78),mat('hl',(1,.95,.8),.3,emit=3),.02)
        box('tail',.08,.45,.13,(-2.14,s*.58,.8),mat('tl',(1,.01,.01),.3,emit=2),.02)
        box('mirror',.14,.22,.14,(.82,s*1.0,1.08),paint,.04)
        for x in (1.38,-1.38):
            w=f"wheel_{'f' if x>0 else 'r'}{'l' if s>0 else 'r'}"
            t=cyl(w,.38,.3,(x,s*.84,.38),black)
            parts=[cyl('rim',.23,.32,(x,s*.84,.38),chrome)]
            for k in range(3):
                sp=box('spoke',.42,.335,.055,(x,s*.84,.38),black,0);sp.rotation_euler.y=k*math.pi/3;parts.append(sp)
            for p in parts:
                p.parent=t;p.matrix_parent_inverse=t.matrix_world.inverted() if False else p.matrix_parent_inverse
                bpy.context.view_layer.update();p.matrix_parent_inverse=t.matrix_world.inverted()
    export(f'web/car_{name}.glb')
