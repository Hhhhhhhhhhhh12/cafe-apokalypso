"""Deterministic animation of approved art; native Pixelorama v8 projects.
All image identities stay in source files; split masks are editable project layers.
"""
from pathlib import Path
import copy,io,json,math,zipfile,hashlib
from collections import deque
from PIL import Image,ImageDraw
import numpy as np
ROOT=Path(__file__).parent
TEMPLATE=ROOT/'jana/gehen-vorne.pxo'
SIZE=256;N=24;STRIDE=56;SCALE=.625

def png_bytes(im):
 b=io.BytesIO();im.save(b,format='PNG');return b.getvalue()

def partition(source,top):
 a=np.array(source);alpha=a[:,:,3];near=np.zeros((SIZE,SIZE),dtype=bool)
 prior=128
 for y in range(top,SIZE):
  # Follow the transparent gap between trousers and shoes rather than a vertical cut.
  empty=alpha[y,110:143]<35
  runs=[];start=None
  for x,v in enumerate(list(empty)+[False]):
   if v and start is None:start=x
   if not v and start is not None:
    if start>0 and x<33:runs.append((110+(start+x-1)/2,x-start))
    start=None
  if runs:
   best=min(runs,key=lambda r:abs(r[0]-prior)-min(r[1],5)*.2)[0]
   prior=max(prior-2,min(prior+2,best))
  near[y,:round(prior)]=True
 # Reassign isolated toe fragments to the leg they actually belong to.
 # A cut through crossed shoes can otherwise create a floating slice of sole.
 masks=[~near,near]
 lower=np.indices(alpha.shape)[0]>=top
 for idx in [0,1]:
  occupied=(masks[idx]&lower&(alpha>15));seen=np.zeros_like(occupied);components=[]
  for yy,xx in zip(*np.nonzero(occupied)):
   if seen[yy,xx]:continue
   q=deque([(int(yy),int(xx))]);seen[yy,xx]=True;pixels=[]
   while q:
    y,x=q.popleft();pixels.append((y,x))
    for dy in [-1,0,1]:
     for dx in [-1,0,1]:
      ny,nx=y+dy,x+dx
      if 0<=ny<SIZE and 0<=nx<SIZE and occupied[ny,nx] and not seen[ny,nx]:seen[ny,nx]=True;q.append((ny,nx))
   components.append(pixels)
  if components:
   biggest=max(len(c) for c in components)
   for pixels in components:
    if len(pixels)<max(12,biggest*.15):
     for y,x in pixels:masks[idx][y,x]=False;masks[1-idx][y,x]=True
 parts=[]
 for which in masks:
  layer=a.copy();layer[:,:,3]=np.where(which&lower,alpha,0);layer[layer[:,:,3]==0,:3]=0;parts.append(Image.fromarray(layer))
 upper=a.copy();upper[top+5:,:,3]=0;upper[upper[:,:,3]==0,:3]=0
 return parts,Image.fromarray(upper)

def shift_leg(source,top,phase,dy,stride=56,lift_height=9):
 p=phase%1
 if p<.5:q=.25-p;lift=0
 else:
  u=(p-.5)*2;q=-.25+.5*u*u*(3-2*u);lift=lift_height*math.sin(math.pi*u)
 dx=.8944271909999159*stride*q;oy=math.copysign(.4472135954999579,dy)*stride*q-lift
 ankle=229;bob=4+math.sin(4*math.pi*p);out=Image.new('RGBA',(SIZE,SIZE))
 def point(y):
  t=max(0,min(1,(y-top)/(ankle-top)));bend=4*math.sin(math.pi*t)*max(0,math.sin(2*math.pi*(p-.5)))
  return dx*t+bend,y+bob*(1-t)+oy*t
 for y in range(top,SIZE):
  x,z=point(y);_,end=point(y+1);strip=source.crop((0,y,SIZE,y+1));strip=strip.resize((SIZE,max(1,math.ceil(end)-math.floor(z))),Image.Resampling.BICUBIC);out.alpha_composite(strip,(round(x),math.floor(z)))
 return out

def write_pxo(path,frames_by_layer,ms=25):
 with zipfile.ZipFile(TEMPLATE) as z:meta=json.loads(z.read('data.json'));mimetype=z.read('mimetype')
 meta['current_frame']=0;meta['current_layer']=2;meta['export_profile']={};meta['frames']=[]
 layer_template=meta['layers'][0];meta['layers']=[]
 for name in ['Bein hinten','Bein vorne','Oberkoerper und Arme']:
  layer=copy.deepcopy(layer_template);layer['name']=name;meta['layers'].append(layer)
 meta['metadata']={'review_status':'candidate','method':'distance-derived deformation of source artwork','original_art_unchanged':True}
 for layers in frames_by_layer:
  meta['frames'].append({'cels':[{'image_size':'Vector2i(256, 256)','metadata':{},'offset':'(0, 0)','opacity':1.,'ui_color':'(0.0, 0.0, 0.0, 0.0)','z_index':0} for _ in layers],'duration':ms/1000,'metadata':{}})
 with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED) as z:
  z.writestr('mimetype',mimetype);z.writestr('data.json',json.dumps(meta));preview=Image.new('RGBA',(SIZE,SIZE))
  for l in frames_by_layer[0]:preview.alpha_composite(l)
  z.writestr('preview.png',png_bytes(preview))
  for n,layers in enumerate(frames_by_layer,1):
   for k,im in enumerate(layers,1):
    z.writestr(f'image_data/frames/{n}/layer_{k}',im.tobytes());z.writestr(f'image_data/frames/{n}/indices_layer_{k}',b'\0')

profiles=json.loads((ROOT/'animationsprofile.json').read_text())
for who,profile in profiles.items():
 folder=ROOT/who;info={'name':who,'status':'Neue Ansichten und Zyklen zur visuellen Abnahme','source_approval':'Arbeitskleidung und Identität 2026-11-17 abgenommen','frames':N,'frame_ms':profile['ms'],'display_height_px':145,'stride_screen_px':profile['stride']*.625,'stride_source_px':profile['stride'],'speed_screen_px_s':profile['stride']*.625/(profile['ms']*24/1000),'method':'Imagegen nur für fehlende Richtungsposen; Bewegungsaufbau als Pixelorama-Dateien mit getrennten Beinen und Oberkörper','poses':{}}
 for view,dy in [('vorne',2),('hinten',-2)]:
  source=Image.open(folder/(view+'.png')).convert('RGBA');top=profile['top']
  legs,upper=partition(source,top);frames=[];layers=[]
  for n in range(N):
   p=n/N;l=[shift_leg(legs[0],top,p,dy,profile['stride'],profile['lift']),shift_leg(legs[1],top,p+.5,dy,profile['stride'],profile['lift'])]
   torso=Image.new('RGBA',(SIZE,SIZE));torso.alpha_composite(upper,(0,round(4+math.sin(4*math.pi*p))));l.append(torso);im=Image.new('RGBA',(SIZE,SIZE))
   for part in l:im.alpha_composite(part)
   frames.append(im);layers.append(l)
  sheet=Image.new('RGBA',(SIZE*N,SIZE))
  for n,im in enumerate(frames):sheet.alpha_composite(im,(n*SIZE,0))
  sheet.save(folder/f'gehen-{view}.png');write_pxo(folder/f'gehen-{view}.pxo',layers,profile['ms'])
  # Neutral, then eight-second loop is shown in café by the review page.
  bg=[]
  for im in frames:
   back=Image.new('RGB',(256,256),'#e2cbab');back.paste(im,(0,0),im);bg.append(back)
  pal=bg[0].quantize(colors=256);bg=[im.quantize(palette=pal,dither=Image.Dither.NONE) for im in bg];bg[0].save(folder/f'gehen-{view}.gif',save_all=True,append_images=bg[1:],duration=round(profile['ms']/10)*10,loop=0,disposal=1)
  idle_layers=[];idle_sheet=Image.new('RGBA',(SIZE*N,SIZE))
  for n in range(N):
   amount=(1-math.cos(2*math.pi*n/N))*.65
   cut=top+5;torso=Image.new('RGBA',(SIZE,SIZE));part=upper.crop((0,0,SIZE,cut)).resize((SIZE,cut-round(amount)),Image.Resampling.LANCZOS);torso.alpha_composite(part,(0,round(amount)))
   ls=[legs[0],legs[1],torso];fr=Image.new('RGBA',(SIZE,SIZE))
   for layer in ls:fr.alpha_composite(layer)
   idle_layers.append(ls);idle_sheet.alpha_composite(fr,(n*SIZE,0))
  idle_sheet.save(folder/f'ruhig-{view}.png');write_pxo(folder/f'ruhig-{view}.pxo',idle_layers,160)
  info['poses'][view]={'sha256':hashlib.sha256((folder/(view+'.png')).read_bytes()).hexdigest(),'sheet':f'gehen-{view}.png','pixelorama':f'gehen-{view}.pxo','idle_sheet':f'ruhig-{view}.png','idle_pixelorama':f'ruhig-{view}.pxo','alpha_bounds':source.getchannel('A').point(lambda a:255 if a>40 else 0).getbbox()}
 (folder/'status.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
 print(who,': zwei native Pixelorama-Projekte, 24 Frames und 3 Ebenen je Richtung')
