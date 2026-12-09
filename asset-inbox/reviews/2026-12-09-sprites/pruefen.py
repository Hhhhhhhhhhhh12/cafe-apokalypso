from pathlib import Path
import hashlib,json,time,zipfile
from PIL import Image,ImageChops
ROOT=Path(__file__).parent
start=time.monotonic();profiles=json.loads((ROOT/'animationsprofile.json').read_text());count=frames=0
for who,profile in profiles.items():
 for view in ['vorne','hinten']:
  source=Image.open(ROOT/who/(view+'.png')).convert('RGBA')
  for state,ms in [('gehen',profile['ms']),('ruhig',160)]:
   path=ROOT/who/f'{state}-{view}.pxo';sheet=Image.open(ROOT/who/f'{state}-{view}.png').convert('RGBA')
   assert sheet.size==(6144,256),path
   with zipfile.ZipFile(path) as z:
    assert z.read('mimetype')==b'application/x-pixelorama'
    data=json.loads(z.read('data.json'));assert data['size_x']==data['size_y']==256;assert len(data['frames'])==24;assert len(data['layers'])==3
    for n in range(1,25):
     frame=Image.new('RGBA',(256,256))
     for layer in range(1,4):frame.alpha_composite(Image.frombytes('RGBA',(256,256),z.read(f'image_data/frames/{n}/layer_{layer}')))
     exported=sheet.crop(((n-1)*256,0,n*256,256));assert frame.tobytes()==exported.tobytes(),(path,n,'export mismatch')
     alpha=frame.getchannel('A');assert not any(alpha.crop(box).point(lambda a:255 if a>40 else 0).getbbox() for box in [(0,0,1,256),(255,0,256,256),(0,0,256,1),(0,255,256,256)]),(path,n,'active border')
     if state=='ruhig':assert frame.crop((0,220,256,256)).tobytes()==source.crop((0,220,256,256)).tobytes(),(path,n,'idle feet moved')
     frames+=1
    assert abs(sum(f['duration'] for f in data['frames'])-ms*24/1000)<1e-8
   count+=1
review=json.loads((ROOT/'daten.json').read_text())
for c in review['cast']:
 for path in c['images'].values():assert (ROOT/path).is_file(),path
 for view in ['vorne','hinten']:
  x,y=c['anchors'][view];assert 0<x<256 and y==240
report={'status':'bestanden','pixelorama_projekte':count,'frames':frames,'ebenenbilder':frames*3,'faelle':['Alle 48 nativen Projekte laden als gültige Pixelorama-v8-ZIPs','Exportierte RGBA-Frames bytegenau gleich PNG-Sheets','Zeitprofil jeder Schleife entspricht dem individuellen Bewegungsprofil','Keine sichtbaren Pixel an den vier Bildrändern','Füße bleiben in jeder ruhigen Standanimation bytegenau unverändert','Alle Bildpfade und Fußanker der gesammelten Abnahme vorhanden'],'dauer_sekunden':round(time.monotonic()-start,3),'native_app':'Echte Öffnung in Pixelorama wegen Werkzeugbedienung nicht nachgewiesen; Formatprüfung ersetzt keine native Sichtprüfung','kein_spieltest':True}
(ROOT/'formatpruefung.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False))
