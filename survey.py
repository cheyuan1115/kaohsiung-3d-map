"""逐區建立待核對空照圖板；只處理有高樓門牌的不同圖幅。"""
from pathlib import Path
import json, math, time, urllib.request, os
from PIL import Image, ImageDraw
from io import BytesIO
from collections import defaultdict
base=Path(__file__).resolve().parent
cache=base.parent/'kh-source'/'audit'
cache.mkdir(parents=True,exist_ok=True)
N=2**18
def tile(layer,x,y):
    path=cache/f'{layer}_{x}_{y}.png'
    if not path.exists():
        url=f'https://wmts.nlsc.gov.tw/wmts/{layer}/default/GoogleMapsCompatible/18/{y}/{x}'
        req=urllib.request.Request(url,headers={'User-Agent':'KaohsiungMap/1.0'})
        with urllib.request.urlopen(req,timeout=12) as resp:
            data=resp.read(2500000)
        img=Image.open(BytesIO(data))
        if img.size!=(256,256):raise ValueError('size')
        img.load()
        path.write_bytes(data)
        time.sleep(.45)
    return Image.open(path).convert('RGBA')

def audit(district):
    rows=json.loads((base/f'{district}.js').read_text('utf8').split(',',1)[1][:-1])
    groups=defaultdict(list)
    for i,row in enumerate(rows):
        if row[3]<6:continue
        x=(row[5]+180)/360*N
        y=(1-math.asinh(math.tan(math.radians(row[6])))/math.pi)*N/2
        groups[int(x),int(y)].append([i,round(256*(x%1)),round(256*(y%1)),row[3]])
    folder=cache/str(district)
    folder.mkdir(exist_ok=True)
    for (x,y),pts in sorted(groups.items(),key=lambda item:-max(p[3] for p in item[1])):
        dst=folder/f'{x}_{y}.png'
        if dst.exists():continue
        if (cache/'STOP').exists():return
        try:
            photo=tile('PHOTO2',x,y)
            outline=tile('BUILDX',x,y)
            view=Image.new('RGB',(512,256))
            view.paste(photo,(0,0))
            view.paste(Image.alpha_composite(photo,outline),(256,0))
            draw=ImageDraw.Draw(view)
            for i,u,v,h in pts:
                draw.ellipse((u+253,v-3,u+259,v+3),fill='yellow')
                draw.text((u+260,v-6),str(h),fill='white',stroke_width=1,stroke_fill='black')
            dst.with_suffix('.json').write_text(json.dumps(pts))
            view.save(dst)
            print(district,x,y,len(pts),flush=True)
        except Exception as err:
            print('ERROR',district,x,y,str(err),flush=True)
            if 'HTTP Error 4' in str(err):raise
            time.sleep(3)
if __name__=='__main__':
    for district in [9]+[k for k in range(1,39) if k!=9]:
        if (cache/'STOP').exists():break
        audit(district)
