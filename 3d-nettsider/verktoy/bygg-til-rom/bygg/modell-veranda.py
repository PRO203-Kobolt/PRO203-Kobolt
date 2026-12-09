# Enkel 3D-modell: 7 etasjer x 4 boliger med gjennomgående verandaer. Gir målbilde og nøyaktig plass til hver bolig.
# blender -b -P modell-veranda.py -- <utmappe>   Endre B, H, F, N (bredde, høyde, etasjer, boliger per etasje) og omgivelsene.
import bpy, json, math, sys
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
import os;UT=os.path.abspath(sys.argv[-1])   # full sti: Blender på Windows lagrer ellers i C:\
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def mat(n,c,r=.8,em=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    return m
M=dict(tegl=mat('tegl',(.30,.10,.06)),tre=mat('tre',(.42,.27,.15)),glass=mat('glass',(.03,.05,.07),.12),betong=mat('betong',(.45,.43,.40)),mork=mat('mork',(.03,.03,.03)),fjell=mat('fjell',(.16,.16,.15)),vann=mat('vann',(.03,.07,.10),.08),aas=mat('aas',(.05,.09,.10)),gras=mat('gras',(.08,.12,.05)),furu=mat('furu',(.02,.05,.03)),stamme=mat('stamme',(.12,.06,.03)))
def box(x0,x1,y0,y1,z0,z1,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);o.data.materials.append(M[m]);return o
B,H,F,N=7.6,3.15,7,4;W=B*N;D=15;G=1.2
box(-.5,W+.5,0,D,G-1.2,G+F*H+1.0,'tegl')
for f in range(F):
    z=G+f*H
    box(-.5,W+.5,-2.1,.05,z-.16,z+.16,'betong')
    for s in range(N):
        x=s*B
        box(x+.5,x+B-.5,-.06,.1,z+.2,z+2.65,'glass')
        for k in (.5,2.7,4.9,B-.6): box(x+k,x+k+.09,-.12,0,z+.2,z+2.65,'mork')
        box(x-.14,x+.14,-2.1,0,z,z+H,'betong')
        box(x+.14,x+B-.14,-2.14,-2.04,z+.12,z+1.1,'tre')
        n=int((B-.3)/.22)
        for i in range(n): box(x+.2+i*.22,x+.28+i*.22,-2.19,-2.12,z+.1,z+1.1,'tre')
    box(W-.14,W+.14,-2.1,0,z,z+H,'betong')
    for y in (2.5,6.5,10.5): box(W+.45,W+.56,y,y+1.6,z+.5,z+2.6,'glass'); box(-.56,-.45,y,y+1.6,z+.5,z+2.6,'glass')
box(-.7,W+.7,-2.3,D+.2,G+F*H,G+F*H+.35,'betong')
box(W*.35,W*.6,5,11,G+F*H,G+F*H+2.4,'mork')
box(-90,120,-7,60,-1.4,.0,'gras');box(-90,120,-9,-4,-1.6,.05,'fjell')
box(-400,400,-200,600,-2,-1.55,'vann')
import random;random.seed(4)
for i in range(46):
    x=random.uniform(-70,100);r=random.uniform(.8,2.6);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=(x,random.uniform(-12.5,-9),-1.2));o=bpy.context.object;o.scale=(1.6,1,.6);o.data.materials.append(M['fjell'])
def furu(x,y,h):
    bpy.ops.mesh.primitive_cylinder_add(radius=.22,depth=h,location=(x,y,h/2));bpy.context.object.data.materials.append(M['stamme'])
    for k in range(5): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1.9-.2*k,location=(x+random.uniform(-.8,.8),y,h*(.55+.1*k)));o=bpy.context.object;o.scale=(1.3,1.3,.55);o.data.materials.append(M['furu'])
for x,y,h in [(-9,-3,13),(-13,3,16),(-20,6,14),(-28,2,11),(-38,8,15),(W+6,0,13),(W+10,6,16),(W+17,3,12),(W+25,8,15),(W+36,5,13)]: furu(x,y,h)
for x,r,h in [(-260,150,42),(-90,170,56),(110,190,48),(300,170,60)]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=(x,520,-4));o=bpy.context.object;o.scale=(r,90,h);o.data.materials.append(M['aas'])
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.20,.32,.50,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.0
l=bpy.data.lights.new('sol','SUN');l.energy=2.2;l.color=(1,.78,.55);l.angle=.2;o=bpy.data.objects.new('sol',l);o.rotation_euler=(math.radians(58),0,math.radians(-38));S.collection.objects.link(o)
c=bpy.data.cameras.new('k');k=bpy.data.objects.new('k',c);S.collection.objects.link(k);S.camera=k
c.lens=31;c.sensor_width=36;c.clip_end=2000
k.location=(-9,-62,9.5);t=Vector((W/2,0,9.5));k.rotation_euler=(t-k.location).to_track_quat('-Z','Y').to_euler();k.rotation_euler.x=math.pi/2
c.shift_x=-.12;c.shift_y=.035
S.render.resolution_x,S.render.resolution_y=2752,1536;S.render.engine='CYCLES';S.cycles.samples=48;S.cycles.use_denoising=True
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=d.type=='OPTIX'
S.cycles.device='GPU';S.view_settings.view_transform='AgX';S.render.image_settings.file_format='JPEG';S.render.filepath=UT+'/mal.jpg'
bpy.context.view_layer.update()
Q={}
for f in range(F):
    for s in range(N):
        z=G+f*H;x=s*B;Q[str((f+1)*100+s+1)]=[[round(v.x,5),round(1-v.y,5)] for v in (world_to_camera_view(S,k,Vector(q)) for q in ((x,-2.15,z+H),(x+B,-2.15,z+H),(x+B,-2.15,z),(x,-2.15,z)))]
json.dump(Q,open(UT+'/mal.json','w'))
print('hjorner',Q['701'][0],Q['704'][1],Q['101'][3],Q['104'][2])
bpy.ops.render.render(write_still=True)
