import zipfile,glob,os,json,shutil,re
from urllib.parse import unquote
A='assets/'
for n in('chars','nature','blaster'):zipfile.ZipFile(f'dl/{n}.zip').extractall('x/'+n)
def gltf(p,name):
    j=json.load(open(p));d=os.path.dirname(p)
    for e in j.get('buffers',[])+j.get('images',[]):
        u=e.get('uri','')
        if u and not u.startswith('data:'):
            s=os.path.join(d,unquote(u));b=os.path.basename(s)
            if os.path.exists(s):shutil.copy(s,A+b)
            else:print('absent',s)
            e['uri']=b
    json.dump(j,open(A+name,'w'))
h=sorted(glob.glob('x/chars/**/*Male*.gltf',recursive=True),key=lambda p:('Superhero' not in p,'Godot' not in p,p))
print('heros',h[:4]);gltf(h[0],'hero.gltf')
seen={}
for p in sorted(glob.glob('x/nature/**/*.gltf',recursive=True)):
    k=re.sub(r'[_ ]?\d+$','',os.path.basename(p)[:-5])
    if re.search('Tree|Pine|Rock|Bush|Fern|Plant|Grass|Mushroom',k):seen.setdefault(k,p)
names=[]
for k,p in list(seen.items())[:10]:gltf(p,k+'.gltf');names.append(k+'.gltf')
print(names);json.dump(names,open(A+'deco.json','w'))
g=sorted(glob.glob('x/blaster/**/*blaster*.glb',recursive=True))[0];shutil.copy(g,A+'gun.glb')
t=os.path.join(os.path.dirname(g),'Textures')
if os.path.isdir(t):shutil.copytree(t,A+'Textures',dirs_exist_ok=True)
for n in('ual.glb','sword.glb','dragon.glb','sky.exr','music.mp3'):shutil.copy('dl/'+n,A+n)
