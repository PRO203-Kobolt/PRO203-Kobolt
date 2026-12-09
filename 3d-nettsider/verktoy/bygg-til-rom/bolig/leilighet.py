# Toroms leilighet, samme bredde som en veranda i bygget. Tegner malbilder fra flere kameraer.
# blender -b -P leilighet.py -- <utmappe> '["oppe","front"]'   (uten listen: alle kameraene)
import bpy, math, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mat(n,c,r=.7,em=0,a=1):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    if a<1:b.inputs['Alpha'].default_value=a
    return m
M=dict(vegg=mat('vegg',(.78,.74,.67)),kutt=mat('kutt',(.06,.07,.08)),gulv=mat('gulv',(.48,.33,.19)),tre=mat('tre',(.45,.28,.15)),eik=mat('eik',(.36,.21,.11)),stein=mat('stein',(.10,.10,.11),.3),sofa=mat('sofa',(.62,.57,.49)),hvit=mat('hvit',(.85,.84,.80)),flis=mat('flis',(.45,.42,.38)),teppe=mat('teppe',(.60,.52,.42)),gron=mat('gron',(.08,.17,.06)),glass=mat('glass',(.5,.65,.75),.05,0,.16),mork=mat('mork',(.04,.035,.03)),lampe=mat('lampe',(1,.72,.4),.5,9),betong=mat('betong',(.45,.43,.40)),terr=mat('terr',(.36,.25,.16)),tekst=mat('tekst',(.30,.20,.16)),bla=mat('bla',(.12,.2,.28)))
def box(x0,x1,y0,y1,z0,z1,m,g='alt'):
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);o.data.materials.append(M[m]);o['g']=g
    if m in('vegg','hvit','sofa','eik','stein','tre'):
        b=o.modifiers.new('b','BEVEL');b.width=.015
    return o
def vegg(x0,x1,y0,y1,h=2.6,g='alt'): box(x0,x1,y0,y1,0,h,'vegg',g);box(x0-.002,x1+.002,y0-.002,y1+.002,h,h+.03,'kutt',g)
W,D,T=7.6,7.2,.14
box(-.1,W+.1,-2.3,D+.14,-.3,-.02,'betong');box(0,W,0,D,-.02,0,'gulv');box(0,W,-2.2,0,-.02,0,'terr')
vegg(0,W,D,D+T);vegg(W,W+T,0,D+T);vegg(-T,0,0,D+T,2.6,'naer');vegg(-T,0,0,D+T,1.0,'lav')
# innervegger: soverom (hoyre foran), bad (hoyre bak), gang
vegg(4.5,4.6,0,2.7);vegg(4.5,4.6,3.6,4.9);vegg(4.5,W,3.95,4.05);vegg(5.5,W,6.0,6.1);vegg(5.45,5.55,4.0,4.2);vegg(5.45,5.55,5.0,6.1)
box(4.6,W,4.05,6.0,0,.01,'flis')
# vinduer mot fjorden
for a,b in((0,4.5),(4.6,W)):
    box(a,b,-.02,.0,.05,2.5,'glass','glass');n=3 if a==0 else 2
    for i in range(n+1): x=a+(b-a)*i/n;box(x-.03,x+.03,-.06,.04,0,2.55,'mork')
    box(a,b,-.06,.04,2.5,2.6,'mork')
# veranda
n=int(W/.11)
for i in range(n): box(i*.11,i*.11+.06,-2.28,-2.22,-.28,1.02,'tre')
for i in range(20): box(-.06,0,-2.2+i*.11,-2.14+i*.11,-.28,1.02,'tre');box(W,W+.06,-2.2+i*.11,-2.14+i*.11,-.28,1.02,'tre')
box(-.06,W+.06,-2.3,-2.2,1.0,1.05,'tre')
box(.7,2.3,-1.9,-1.2,.1,.42,'tre');box(.7,2.3,-1.35,-1.15,.42,.78,'sofa');box(1.2,1.9,-.95,-.5,.2,.36,'eik')
box(5.2,6.1,-1.6,-.9,.68,.73,'eik');box(4.6,5.0,-1.5,-1.0,.1,.45,'tre');box(6.3,6.7,-1.5,-1.0,.1,.45,'tre')
def plante(x,y,h=1.1,r=.3):
    box(x-.18,x+.18,y-.18,y+.18,0,.36,'tekst')
    for k in range(4): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r*(1-.12*k),location=(x+.1*math.sin(k*2.4),y+.1*math.cos(k*2.4),.45+h*.22*k));bpy.context.object.data.materials.append(M['gron']);bpy.context.object['g']='alt'
for p in((.35,-1.9),(3.2,-1.95),(7.2,-1.9),(3.9,-.35)): plante(*p)
# stue: sofa mot vest, teppe, bord, hylle
box(.9,3.7,.9,3.1,0,.02,'teppe');box(.25,1.15,.8,3.2,.1,.42,'sofa');box(.12,.4,.8,3.2,.42,.8,'sofa');box(.25,1.9,3.0,3.75,.1,.42,'sofa');box(.25,1.9,3.6,3.8,.42,.8,'sofa')
box(1.8,2.6,1.5,2.4,.28,.36,'eik');box(4.2,4.48,.5,2.5,.15,.5,'eik');box(4.44,4.49,.8,2.2,.75,1.5,'mork');box(3.2,3.9,.55,1.2,.1,.4,'tekst');box(3.35,3.9,.4,.6,.4,.8,'tekst')
# spisebord og kjokken
box(1.0,2.0,4.2,5.0,.70,.75,'eik')
for x,y in((.75,4.35),(.75,4.75),(2.1,4.35),(2.1,4.75)): box(x-.05,x+.2,y-.12,y+.12,.1,.46,'eik')
box(.05,4.4,6.55,D,0,.88,'eik');box(.05,4.4,6.5,D,.88,.93,'stein');box(.05,4.4,6.85,D,1.5,2.35,'eik');box(0,.02,5.4,6.5,0,2.3,'eik');box(2.2,4.0,5.35,6.0,0,.88,'eik');box(2.15,4.05,5.3,6.05,.88,.93,'stein')
box(.05,4.4,6.82,6.84,1.46,1.49,'lampe')
for x in(2.6,3.5): box(x-.06,x+.06,5.6,5.72,1.55,1.75,'lampe')
bpy.ops.mesh.primitive_uv_sphere_add(radius=.2,location=(1.5,4.6,1.65));bpy.context.object.data.materials.append(M['lampe']);bpy.context.object['g']='alt'
box(.2,.42,.35,.57,1.3,1.55,'lampe')
# soverom
box(5.3,7.0,1.5,3.6,.1,.38,'eik');box(5.35,6.95,1.45,3.5,.38,.58,'hvit');box(5.35,6.95,1.45,2.5,.58,.63,'bla');box(5.2,7.1,3.6,3.72,.1,1.15,'eik');box(5.45,6.1,3.15,3.55,.58,.72,'hvit');box(6.2,6.85,3.15,3.55,.58,.72,'hvit')
box(4.85,5.2,3.35,3.7,.1,.45,'eik');box(7.1,7.4,3.35,3.7,.1,.45,'eik');box(4.95,5.08,3.45,3.58,.55,.75,'lampe');box(7.18,7.31,3.45,3.58,.55,.75,'lampe');box(7.2,W,.4,1.3,0,2.3,'eik')
# bad
box(5.7,7.0,5.5,5.98,.35,.78,'eik');box(5.7,7.0,5.45,5.98,.78,.83,'stein');box(5.9,6.8,5.95,5.99,1.1,2.0,'lampe');box(6.6,W,4.07,5.0,0,.03,'stein');box(6.55,6.58,4.07,5.0,.03,2.1,'glass','glass');box(5.7,6.1,4.1,4.65,.2,.45,'hvit')
# gang
box(4.65,5.3,6.6,D,0,2.2,'eik')
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
for i,(x,y,e) in enumerate([(2.2,2,70),(2.2,5,70),(6.1,2,45),(6.4,5,35),(5,6.4,20)]):
    l=bpy.data.lights.new('l%d'%i,'AREA');l.energy=e;l.size=1.6;l.color=(1,.82,.6);o=bpy.data.objects.new('l%d'%i,l);o.location=(x,y,3.4 if i<9 else 2);S.collection.objects.link(o)
c=bpy.data.cameras.new('k');k=bpy.data.objects.new('k',c);S.collection.objects.link(k);S.camera=k;c.sensor_width=36;c.clip_start=.05
tak=box(-.14,W+.14,-2.3,D+.14,2.62,2.8,'betong','tak')
S.render.resolution_x,S.render.resolution_y=1376,768;S.render.engine='CYCLES';S.cycles.samples=64;S.cycles.use_denoising=True
p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=d.type=='OPTIX'
S.cycles.device='GPU';S.render.image_settings.file_format='JPEG'
# navn: (kamera, mal, lens, shift, tak, naer vegg, bakgrunn)
K={'oppe':((-7.6,-13.2,15.2),(3.7,2.3,0),44,(.07,0),0,0,(.004,.012,.024)),
 'front':((3.8,-17,1.25),(3.8,0,1.25),36,(0,0),1,1,(.004,.012,.024)),
 'stue':((3.55,6.35,1.5),(1.75,0,1.12),20,(0,0),1,1,(.16,.27,.45)),
 'sove':((4.95,3.75,1.5),(6.6,0,.95),19,(0,0),1,1,(.16,.27,.45)),
 'bad':((5.72,4.15,1.5),(6.5,6.0,1.15),17,(0,0),1,1,(.16,.27,.45)),
 'veranda':((.35,-.35,1.55),(6.0,-2.6,1.0),20,(0,0),1,1,(.16,.27,.45))}
R=json.loads(sys.argv[-1]) if sys.argv[-1].startswith('[') else list(K)
import os;out=os.path.abspath(sys.argv[sys.argv.index('--')+1]);P={}
for n in K:
    (l,t,f,sh,tk,nv,b)=K[n];k.location=l;k.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler();c.lens=f;c.shift_x,c.shift_y=sh;bg.inputs[0].default_value=(*b,1)
    for o in S.objects:
        g=o.get('g');o.hide_render={'tak':not tk,'naer':not nv,'lav':bool(nv)}.get(g,False)
    bpy.context.view_layer.update()
    if n=='oppe': P={r:[round(v,4) for v in (lambda q:(q.x,1-q.y))(world_to_camera_view(S,k,Vector(q)))] for r,q in dict(stue=(2.2,2.6,.5),sove=(6.1,2.2,.7),bad=(6.5,5,.6),veranda=(4,-1.2,.4),kjokken=(2.6,5.8,1)).items()}
    if n in R: S.render.filepath=f'{out}/l-{n}.jpg';bpy.ops.render.render(write_still=True)
json.dump(P,open(out+'/rom.json','w'));print('ROM',P)
