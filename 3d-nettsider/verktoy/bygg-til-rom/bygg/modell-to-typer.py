# To andre byggtyper: trehus med dype verandaer (park) og teglbygg med små balkonger (tegl). Fire boliger per etasje.
# blender -b -P modell-to-typer.py -- park|tegl   Lager mal-park.jpg eller mal-tegl.jpg der du står.
import bpy, json, math, sys, random
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
HVA=sys.argv[-1]; PARK=HVA=='park'
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mat(n,c,r=.8):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;return m
M=dict(tegl=mat('a',(.33,.10,.05)),tre=mat('b',(.55,.33,.16)),tak=mat('c',(.62,.40,.22)),glass=mat('d',(.04,.07,.10),.1),lys=mat('e',(.5,.5,.48)),mork=mat('f',(.025,.025,.025)),gras=mat('g',(.09,.16,.05)),vann=mat('h',(.03,.07,.10),.06),sti=mat('i',(.4,.38,.34)),aas=mat('j',(.05,.09,.08)),tr=mat('k',(.05,.11,.03)),st=mat('l',(.6,.6,.55)),rekk=mat('m',(.35,.42,.45),.2))
def box(x0,x1,y0,y1,z0,z1,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);o.data.materials.append(M[m]);return o
def tre(x,y,h,r=2.):
    bpy.ops.mesh.primitive_cylinder_add(radius=.16,depth=h*.7,location=(x,y,h*.35));bpy.context.object.data.materials.append(M['st'])
    for k in range(5): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r*(1-.12*k),location=(x+random.uniform(-.7,.7),y,h*(.45+.12*k)));bpy.context.object.data.materials.append(M['tr'])
random.seed(3)
N=4
if PARK: B,H,F,G,D=6.5,3.4,4,.5,13
else:    B,H,F,G,D=6.6,3.3,5,.9,14
W=B*N
v='tre' if PARK else 'tegl'
if PARK:
    box(0,W,1.9,D,0,G+F*H,v)
    box(-.35,0,0,D,0,G+F*H+.5,v);box(W,W+.35,0,D,0,G+F*H+.5,v)
    box(-.45,W+.45,-.15,D,G+F*H,G+F*H+.6,v)
    for f in range(F):
        z=G+f*H
        box(0,W,0,1.95,z-.2,z+.16,v)
        for s in range(N):
            x=s*B
            box(x+.5,x+B-.5,1.82,1.95,z+.2,z+2.75,'glass')
            for k in (.5,2.2,3.9,B-.6): box(x+k,x+k+.1,1.75,1.85,z+.2,z+2.75,'mork')
            if f: box(x+.3,x+B-.3,.02,.07,z+.16,z+1.15,'rekk')
    for s in range(1,N): box(s*B-.3,s*B+.3,-.05,1.9,0,G+F*H,v)
else:
    box(0,W,0,D,0,G+F*H+.9,v);box(-.1,W+.1,-.1,D+.1,G+F*H+.9,G+F*H+1.05,'mork')
    for f in range(F):
        z=G+f*H
        for s in range(N):
            x=s*B
            box(x+.75,x+B-.75,-.04,.1,z+.15,z+2.65,'glass')
            for k in (.75,2.4,4.1,B-.85): box(x+k,x+k+.1,-.1,0,z+.15,z+2.65,'mork')
            box(x+.55,x+B-.55,-1.5,0,z-.12,z+.1,'mork')
            for i in range(int((B-1.1)/.2)+1): box(x+.55+i*.2,x+.58+i*.2,-1.5,-1.46,z,z+1.1,'mork')
            box(x+.55,x+B-.55,-1.52,-1.45,z+1.07,z+1.13,'mork')
for f in range(F):
    for y in (2.5,6.5,10): box(-.42,-.3,y,y+1.5,G+f*H+.4,G+f*H+2.6,'glass')
if PARK:
    box(-200,200,-70,200,-.5,0,'gras')
    box(-60,90,-9,-6.6,0,.03,'sti');box(-11,-8.6,-60,-9,0,.03,'sti')
    for x,y,h in [(-6,-3,10),(-10,2,13),(-15,-7,12),(-21,4,14),(-29,-2,12),(W+5,1,11),(W+9,-5,9),(W+15,4,13)]: tre(x,y,h)
    box(-62,-26,22,34,0,10,'tre');box(W+22,W+52,20,32,0,10,'tre')
else:
    box(-200,200,-11,200,-2,0,'sti');box(-200,200,-200,-11,-2.2,-1.9,'vann');box(-200,200,-11.5,-11,-2.2,.1,'lys')
    for x,y,h in [(-7,-6,7),(-15,-6,8),(-24,-6,7),(W+6,-6,7),(W+14,-6,8)]: tre(x,y,h,1.5)
    box(-60,-24,10,24,0,13,'tegl');box(W+24,W+60,16,30,0,13,'tegl')
for x,r,h in [(-260,170,50),(-60,180,62),(130,190,50),(320,170,60)]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=(x,520,-4));o=bpy.context.object;o.scale=(r,90,h*(.5 if PARK else 1));o.data.materials.append(M['aas'])
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.20,.32,.50,1)
l=bpy.data.lights.new('sol','SUN');l.energy=2.2;l.color=(1,.78,.55);l.angle=.2;o=bpy.data.objects.new('sol',l);o.rotation_euler=(math.radians(58),0,math.radians(-38));S.collection.objects.link(o)
c=bpy.data.cameras.new('k');k=bpy.data.objects.new('k',c);S.collection.objects.link(k);S.camera=k
c.lens=31;c.sensor_width=36;c.clip_end=2000
zk=6.2 if PARK else 8
k.location=(-7.5,-50,zk);t=Vector((W/2,0,zk));k.rotation_euler=(t-k.location).to_track_quat('-Z','Y').to_euler()
c.shift_x=-.125;c.shift_y=.02 if PARK else .035
S.render.resolution_x,S.render.resolution_y=2048,1144;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=d.type=='OPTIX'
S.cycles.device='GPU';S.view_settings.view_transform='AgX';S.render.image_settings.file_format='JPEG';S.render.filepath=bpy.path.abspath('//') or '';import os;S.render.filepath=os.path.join(os.getcwd(),f'mal-{HVA}.jpg')
bpy.context.view_layer.update()
fy=0 if PARK else -1.5
print('HJ',HVA,[[round(q.x,4),round(1-q.y,4)] for q in (world_to_camera_view(S,k,Vector(a)) for a in ((0,fy,G+F*H),(W,fy,G+F*H),(W,fy,G),(0,fy,G)))])
bpy.ops.render.render(write_still=True)
