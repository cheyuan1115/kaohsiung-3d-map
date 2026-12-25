import csv, json, re, unicodedata, collections, urllib.request, concurrent.futures
from pathlib import Path
from pyproj import Transformer

raw = Path('../kh-source')
raw.mkdir(exist_ok=True)
def fetch(s):
    p = raw / (s+'.csv')
    if not p.exists():
        url='https://plvr.land.moi.gov.tw/DownloadSeason?season='+s+'&fileName=e_lvr_land_a.csv'
        try:
            b=urllib.request.urlopen(url,timeout=24).read()
            if '鄉鎮市區'.encode() in b[:80] and b.endswith(b'\n'):
                p.write_bytes(b)
        except OSError:
            print('retry',s)
    return p

def norm(a):
    return unicodedata.normalize('NFKC',a).strip().replace('臺','台')
names='鹽埕 鼓山 左營 楠梓 三民 新興 前金 苓雅 前鎮 旗津 小港 鳳山 林園 大寮 大樹 大社 仁武 鳥松 岡山 橋頭 燕巢 田寮 阿蓮 路竹 湖內 茄萣 永安 彌陀 梓官 旗山 美濃 六龜 甲仙 杉林 內門 茂林 桃源 那瑪夏'.split()
areas={n+'區':{} for n in names}
seasons=[str(y)+'S'+str(q) for y in range(101,116) for q in range(1,5) if 1013<=10*y+q<=1153]
with concurrent.futures.ThreadPoolExecutor(5) as pool:
    jobs=list(pool.map(fetch,seasons))
print('missing',[p.stem for p in jobs if not p.exists()])
with open('../d.raw',encoding='utf-8-sig') as f:
    rows=csv.reader(f)
    next(rows)
    for r in rows:
        if not r[9] or not r[10]:continue
        name=names[int(r[1][3:5])-1]+'區'
        a=norm(''.join(r[4:9]))
        if '號' not in a:continue
        key=a.split('號')[0]+'號'
        g=areas[name].setdefault(key,[round(float(r[9])),round(float(r[10])),1,0,[]])
        g[3]+=1
        m=re.search(r'號([一二三四五六七八九十百\d]+)樓',a)
        if m:
            v=m[1]
            def num(x):return '〇一二三四五六七八九'.find(x) if x else 0
            if v.isdecimal(): floor=int(v)
            elif '十' in v:
                h,l=v.split('十',1)
                floor=(num(h) or 1)*10+num(l)
            else:floor=num(v)
            if 1<=floor<=90:g[2]=max(g[2],floor)
seen=set()
for p in reversed(jobs):
    if not p.exists():continue
    with p.open(encoding='utf-8-sig') as f:
        for r in csv.reader(f):
            if len(r)<28 or r[0] not in areas or '建物' not in r[1] or not r[7].isdigit():continue
            a=re.sub(r'^(高雄市)?'+r[0]+r'(?:(?:.{1,6}里)?\d+鄰)?','',norm(r[2]))
            key=a.split('號')[0]+'號'
            g=areas[r[0]].get(key)
            if not g or not r[27] or r[27] in seen or not r[21].isdigit():continue
            seen.add(r[27])
            g[4].append([int(r[7])+19110000,a,round(int(r[21])/10000,1),round(float(r[22] or 0)*3.305785/10000,2),r[11].split('(')[0],r[4],r[10],r[26]!=''])
tr=Transformer.from_crs(3826,4326,always_xy=True)
for i,(name,group) in enumerate(areas.items(),1):
    data=[]
    for a,(x,y,h,n,t) in group.items():
        if h<2 and not t:continue
        lon,lat=tr.transform(x,y)
        if 120<lon<121.2 and 22.4<lat<23.6:
            data.append([a,x,y,h,n,round(lon,6),round(lat,6),sorted(t,reverse=True)])
    print(name,len(data),sum(len(r[-1]) for r in data))
    Path(str(i)+'.js').write_text('showArea('+str(i)+','+json.dumps(data,ensure_ascii=False,separators=(',',':'))+')',encoding='utf8')
Path('areas.js').write_text('const districts='+json.dumps(list(areas),ensure_ascii=False)+';const periods='+json.dumps([p.stem for p in jobs if p.exists()]),encoding='utf8')
