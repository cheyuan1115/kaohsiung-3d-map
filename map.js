const $=id=>document.getElementById(id),T=THREE
const renderer=new T.WebGLRenderer({antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.shadowMap.enabled=true
const canvas=renderer.domElement
document.body.prepend(canvas)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,1,100000)
const controls=new OrbitControls(camera,canvas)
controls.maxPolarAngle=1.48
controls.minDistance=40
scene.background=new T.Color(0xdde9ed)
const sun=new T.DirectionalLight(0xfff1d7,1),sky=new T.HemisphereLight(0xffffff,0x9ebad1,1)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-900,right:900,top:900,bottom:-900,near:1,far:5000})
sun.shadow.normalBias=.4
scene.add(sun,sky,sun.target)
const ground=new T.Mesh(new T.PlaneGeometry(80000,80000),new T.MeshStandardMaterial({color:0xe1ebed}))
ground.rotation.x=-Math.PI/2
ground.receiveShadow=true
scene.add(ground)
const statusBar=document.createElement('div')
statusBar.style.cssText='position:fixed;left:16px;top:85px;background:white;padding:4px 8px;border-radius:6px;font-size:12px'
document.body.append(statusBar)
function reportTiles(){
 const missing=tiles.children.filter(t=>!t.visible)
 statusBar.hidden=port.visible||!missing.length
 statusBar.textContent=missing.some(t=>t.failed)?'部分底圖無法載入':'底圖載入中 '+(tiles.children.length-missing.length)+' / '+tiles.children.length
}
const tiles=new T.Group(),loader=new T.TextureLoader()
scene.add(tiles)
const detailedBuildings=new T.Group()
scene.add(detailedBuildings)
let buildingRequest=0
function clearDetailedBuildings(){
 for(const child of detailedBuildings.children){detailedBuildings.remove(child);child.geometry.dispose();child.material.dispose()}
 if(mesh)mesh.visible=true
}
async function loadDetailedBuildings(id){
 const request=++buildingRequest
 clearDetailedBuildings()
 if(id!==6)return
 try{
  const response=await fetch('https://raw.githubusercontent.com/cheyuan1115/kaohsiung-3d-map/main/district6-buildings.json')
  if(!response.ok)throw new Error('HTTP '+response.status)
  const footprints=await response.json()
  if(request!==buildingRequest||id!==+$('area').value)return
  const positions=[]
  const pathFromRing=(path,ring)=>{
   ring.forEach(([east,north],i)=>{
    const x=east-origin[1],y=north-origin[2]
    if(i===0)path.moveTo(x,y);else path.lineTo(x,y)
   })
   path.closePath()
  }
  for(const [height,rings] of footprints){
   if(!rings?.[0]||rings[0].length<3)continue
   const shape=new T.Shape();pathFromRing(shape,rings[0])
   for(const ring of rings.slice(1)){const hole=new T.Path();pathFromRing(hole,ring);shape.holes.push(hole)}
   const geometry=new T.ExtrudeGeometry(shape,{depth:Math.max(3,height),bevelEnabled:false,steps:1,curveSegments:1})
   geometry.rotateX(-Math.PI/2)
   const part=geometry.toNonIndexed()
   positions.push(part.attributes.position.array)
   part.dispose();geometry.dispose()
  }
  let total=0;for(const part of positions)total+=part.length
  const merged=new Float32Array(total);let offset=0
  for(const part of positions){merged.set(part,offset);offset+=part.length}
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(merged,3));geometry.computeVertexNormals()
  const detailedMesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:0x9eb8c5,roughness:.82,metalness:.04}))
  detailedMesh.castShadow=true;detailedMesh.receiveShadow=true
  if(mesh)mesh.visible=false
  detailedBuildings.add(detailedMesh);draw()
 }catch(error){console.error('Detailed building layer failed',error)}
}
let origin,rows=[],mesh,mode=0,selected,token=0
function draw(){
 if(!origin)return
 stylePort()
 camera.updateMatrixWorld()
 drawLand()
 labelPort()
 sun.target.position.copy(controls.target)
 sun.position.copy(controls.target).addScaledVector(direction,2000)
 renderer.render(scene,camera)
 for(const label of $('tags').children){
  if(label.saleMode!==showSales){
   label.saleMode=showSales
   const r=label.row,t=r[7].find(o=>o[3]>0)
   label.textContent=r[0]+(showSales&&t?' · '+t[3]+' 萬/坪':'')
   label.title=t?'成交日期 '+t[0]:'無單價紀錄'
  }
  const v=pos(label.row).project(camera)
  label.hidden=Math.abs(v.x)>1||Math.abs(v.y)>1||Math.abs(v.z)>1
  label.style.left=(1+v.x)*50+'%'
  label.style.top=(1-v.y)*50+'%'
 }
}
const direction=new T.Vector3()
function light(){
 const m=+$('time').value,s=sunAt($('day').value||'2026-12-25',m)
 direction.set(s.x,s.y,s.z)
 sun.intensity=s.altitude>0?1.15:0
 sky.intensity=s.altitude>0?1.32:.52
 $('clock').value=Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+' ☀ '+Math.round(s.altitude)+'°'
 draw()
}
$('time').oninput=$('day').onchange=light
function pos(r){return new T.Vector3(r[1]-origin[1],r[3]*3.3+1.2,origin[2]-r[2])}
function base(){
 stylePort()
 if(port.visible){draw();return}
 const zoom=controls.getDistance()>2200?14:16,N=2**zoom
 const size=40075016.686*Math.cos(origin[6]*Math.PI/180)/N
 const x=(origin[5]+180)/360*N+controls.target.x/size
 const y=(1-Math.asinh(Math.tan(origin[6]*Math.PI/180))/Math.PI)/2*N+controls.target.z/size
 const needed=new Set()
 for(let i=Math.floor(x)-2;i<=Math.floor(x)+2;i++)for(let j=Math.floor(y)-2;j<=Math.floor(y)+2;j++){
  const key=zoom+'/'+j+'/'+i
  needed.add(key)
  if(tiles.getObjectByName(key))continue
  const tex=loader.load('https://wmts.nlsc.gov.tw/wmts/EMAP15/default/GoogleMapsCompatible/'+key,()=>{tile.visible=true;reportTiles();draw()},undefined,()=>{tile.failed=true;reportTiles()})
  const tile=new T.Mesh(new T.PlaneGeometry(size+.05,size+.05),new T.MeshLambertMaterial({map:tex}))
  tile.visible=false
  tile.name=key
  tile.receiveShadow=true
  tile.rotation.x=-Math.PI/2
  tile.position.set((i+.5-x)*size+controls.target.x,.05,(j+.5-y)*size+controls.target.z)
  tiles.add(tile)
 }
 for(const t of [...tiles.children])if(!needed.has(t.name)){
  tiles.remove(t);t.geometry.dispose();t.material.map.dispose();t.material.dispose()
 }
 reportTiles()
 draw()
}
function focus(r,d=470,top=false){
 const v=pos(r);v.y=0
 controls.target.copy(v)
 camera.position.copy(v).add(new T.Vector3(0,top?d:d*.72,top?.01:d*.77))
 controls.update()
 base()
}
function showArea(id,data){
 if(id!==+$('area').value)return
 loadDetailedBuildings(id)
 rows=data
 selected=null
 $('detail').replaceChildren()
 origin=rows.find(r=>id===9&&r[0]==='復興四路12號')||rows.reduce((a,b)=>a[4]>b[4]?a:b)
 if(id===9)buildPort()
 if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()}
 mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),rows.length)
 mesh.castShadow=mesh.receiveShadow=true
 rows.forEach((r,i)=>{
  const p=pos(r),w=Math.min(19,5+Math.sqrt(r[4]/r[3])*3)
  mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,p.y,w).setPosition(p.x,p.y/2,p.z))
  mesh.setColorAt(i,new T.Color(r[7].length?0xd49b54:0x8ca8b8))
 })
 scene.add(mesh)
 $('stats').textContent=districts[id-1]+' · '+rows.length.toLocaleString()+' 門牌 · '+rows.reduce((s,r)=>s+r[7].length,0).toLocaleString()+' 筆成交'
 light();rank();focus(origin,id===9?510:980)
 if(id===9&&openLand){openLand=false;landMode(true)}
 if(id===9&&jumpHome){jumpHome=false;$('homesView').click()}
}
function load(id){
 $('search').value=''
 $('list').replaceChildren()
 $('stats').textContent='載入中'
 if(parcels.visible)landMode(false)
 $('area').value=id
 $('paper').classList.remove('on')
 const script=document.createElement('script')
 script.src=id+'.js?v=1'
 script.onerror=()=>{$('stats').textContent='行政區載入失敗，請重新整理'}
 document.body.append(script)
}
districts.forEach((n,i)=>$('area').add(new Option(n,i+1)))
$('area').onchange=e=>load(+e.target.value)
$('pilot').onclick=()=>load(9)
$('home').onclick=()=>focus(origin,Math.max(900,...rows.map(r=>pos(r).length()))*2.8)
$('flat').onclick=()=>focus(selected||origin,controls.getDistance(),true)
function line(el,tag,str){
 const node=document.createElement(tag)
 node.textContent=str;el.append(node);return node
}
function landHistory(d,r){
 const history=new Map()
 for(const t of r[7]){
  const zone=t[5].trim()
  if(!zone)continue
  if(!history.has(zone))history.set(zone,[])
  history.get(zone).push(t[0])
 }
 const box=line(d,'section','')
 box.className='landHistory'
 line(box,'strong','土地 · 歷次買賣申報分區')
 if(!history.size)line(box,'div','此門牌缺少分區紀錄')
 for(const [zone,dates] of history){
  const first=Math.min(...dates),last=Math.max(...dates)
  line(box,'div',zone+' · '+dates.length+' 筆 · '+first+(first===last?'':' 至 '+last))
 }
 line(box,'small','依門牌號彙整，可能跨地號或改建。現行法定用途請另查。')
 const a=line(box,'a','高雄市都市計畫書圖 ↗')
 a.href='https://urban-web.kcg.gov.tw/'
 a.target='_blank'
 const b=line(box,'button','查看地圖位置')
 b.onclick=()=>{document.body.classList.remove('panel');focus(r,300)}
}
function theOne(r){
 return +$('area').value===9&&/^新光路(27|29|31|35|37|39)號$/.test(r[0])
}
function showOne(d,r){
 const houses=rows.filter(theOne)
 const sales=houses.flatMap(a=>a[7]).sort((a,b)=>b[0]-a[0])
 line(d,'h2','遠雄 THE ONE')
 line(d,'p','新光路 27–39 號 · 建商公布 239 戶住家')
 line(d,'small','建築師雜誌記載地上 68 層、264.6 公尺，含飯店。現有門牌僅見至 58 樓，圖上仍為門牌定位。')
 for(const [name,url] of [['建商資料','https://www.farglory-realty.com.tw/buildings/o1/'],['建築師雜誌','https://www.twarchitect.org.tw/works/遠雄the-one/']]){
  const a=line(d,'a',name+' ↗　')
  a.href=url;a.target='_blank'
 }
 line(d,'p','六個門牌共 '+sales.length+' 筆買賣，可能含同戶轉售。點門牌查看分戶成交。')
 for(const a of houses){
  const b=line(d,'button',a[0]+' · '+a[7].length+' 筆')
  b.disabled=a===r
  b.onclick=()=>pick(a)
 }
 line(d,'h3','目前選取')
}
function pick(r){
 document.body.classList.add("panel")
 selected=r
 focus(r)
 const d=$('detail')
 d.replaceChildren()
 if(theOne(r))showOne(d,r)
 line(d,'h2',r[0])
 line(d,'small','門牌 '+r[4]+' 筆（含店面） · '+(r[3]>1?'最高見 '+r[3]+' 樓':'樓層待查')+' · 成交 '+r[7].length+' 筆')
 const link=line(d,'a',' 查看位置 ↗')
 link.href='https://www.openstreetmap.org/#map=19/'+r[6]+'/'+r[5]
 link.target='_blank'
 parkInfo(d,r)
 landHistory(d,r)
 for(const [date,address,total,unit,type,zone,floors,note] of r[7]){
  line(d,'div',date+'　'+total+' 萬　'+(unit?unit+' 萬/坪':'單價未列'))
  line(d,'small',address+' · '+type+' '+floors+(zone?' · 交易分區 '+zone:'')+(note?' · 有備註':''))
 }
 $('detail').parentElement.scrollTop=0
 $('tags').replaceChildren()
 line($('tags'),'span',r[0]).row=r
 draw()
}
function rank(){
 const q=$('search').value.normalize('NFKC').replaceAll('臺','台')
 const matches=rows.filter(r=>r[0].includes(q)||(theOne(r)&&'遠雄theone'.includes(q.toLowerCase().replaceAll(' ',''))))
 const extra=[]
 if(q&&+$('area').value===9&&!mode){
  for(const site of northSites){
   for(const n of site.numbers){
    const addr='復興四路'+n+'號'
    if(addr.includes(q)||site.name.includes(q))extra.push([addr,site])
   }
  }
 }
 const key=[0,3,2][mode]
 const hits=matches.flatMap(r=>r[7].filter(t=>t[key]>0).map(t=>[r,t])).sort((a,b)=>b[1][key]-a[1][key])
 const list=$('list')
 list.replaceChildren()
 line(list,'small',(matches.length+extra.length)+' 門牌 · '+hits.length+' 筆符合 · 最多顯示 50 筆')
 for(const [addr,site] of extra){
  const b=line(list,'button',addr)
  line(b,'div','高軟北區 · 無配對成交')
  b.onclick=()=>{
   $('paper').classList.remove('on')
   focus(['',origin[1]+(site.anchor[0]-351.4)*.551,origin[2]-(site.anchor[1]-351)*.551],280)
   northInfo(site)
  }
 }
 for(const [r,t] of (q&&!mode?matches.slice(0,50-extra.length).map(r=>[r,r[7][0]]):hits.slice(0,50))){
  const b=line(list,'button',r[0])
  if(t)line(b,'b',mode===1?t[3]+' 萬/坪':t[2]+' 萬')
  line(b,'div',t?t[0]+' · '+t[4]:'無匹配交易')
  b.onclick=()=>pick(r)
 }
 Array.from($('tabs').children).forEach((b,i)=>b.classList.toggle('on',mode===i))
 $('tags').replaceChildren()
 const labels=[]
 for(const r of matches.slice().sort((a,b)=>b[3]-a[3])){
  if(labels.every(o=>pos(o).distanceTo(pos(r))>180)){
   labels.push(r);line($('tags'),'span',r[0]).row=r
   if(labels.length===8)break
  }
 }
 draw()
}
$('search').oninput=()=>{$('detail').replaceChildren();rank()}
Array.from($('tabs').children).forEach((b,i)=>b.onclick=()=>{mode=i;$('detail').replaceChildren();rank()})
let start
canvas.onpointerdown=e=>start=[e.clientX,e.clientY]
canvas.onclick=e=>{
 if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5||!mesh)return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const building=port.visible&&ray.intersectObjects(blocks.children.filter(o=>o.isMesh))[0]
 if(building){
  const model=building.object.userData.record
  if(building.object.userData.site)return northInfo(building.object.userData.site,model)
  const a=building.object.userData.addresses
  if(a.length){
   pick(a[0])
   modelInfo($('detail'),model)
   for(const r of a.slice(1))line($('detail'),'button',r[0]).onclick=()=>pick(r)
  }else{
   document.body.classList.add('panel')
   $('detail').replaceChildren()
   line($('detail'),'h2','底圖建物')
   modelInfo($('detail'),model)
  }
  return
 }
 if(port.visible&&parcels.visible){
  const h=ray.intersectObjects(parcels.children)[0]
  if(h)inspectLand(h.object)
  return
 }
 if(!mesh.visible)return
 const hit=ray.intersectObject(mesh)[0]
 if(hit)pick(rows[hit.instanceId])
}
function resize(){
 camera.aspect=innerWidth/innerHeight
 camera.setViewOffset(innerWidth,innerHeight,0,-innerHeight*.065,innerWidth,innerHeight)
 camera.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight);draw()
}
controls.addEventListener('change',draw)
controls.addEventListener('end',base)
window.onresize=resize
resize()
