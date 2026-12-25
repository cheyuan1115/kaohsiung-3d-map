// 圖 2-2-1 對照 EMAP15 岸線和路口，座標為街廓示意，非地籍線。
const plan='https://urban-web.kcg.gov.tw/KDA/web_upload/KDA05/KDA0501/'+encodeURIComponent('計畫書')+'20231027162528-7.pdf'
let openLand=false
const parcels=new T.Group()
port.add(parcels)
const uses={
 '世貿':['世貿用地',70,280,0x5285d1],
 '特倉3':['特定倉儲轉運專用區',70,490,0xc59148],
 '特貿7':['特定經貿核心專用區',60,490,0xab505d],
 '特倉2':['特定倉儲轉運專用區',60,490,0xbb7949],
 '特貿5':['特定經貿核心專用區',60,630,0xb85063],
 '特貿4':['特定經貿核心專用區',60,630,0xc26178]
}
function parcel(code,type,points){
 const [use,bcr,far,color]=uses[type]
 const vs=points.map(([u,v])=>new T.Vector2((u-429.7)*1.102,(462.5-v)*1.102))
 const face=new T.Mesh(new T.ShapeGeometry(new T.Shape(vs)),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.79}))
 const outline=new T.LineLoop(new T.BufferGeometry().setFromPoints(vs.map(v=>new T.Vector3(v.x,.65,-v.y))),new T.LineBasicMaterial({color:0xffe6ab}))
 face.add(outline)
 outline.rotation.x=Math.PI/2
 face.rotation.x=-Math.PI/2
 face.position.y=.42
 face.userData={code,use,bcr,far}
 parcels.add(face)
 const center=vs.reduce((a,v)=>a.add(v),new T.Vector2()).divideScalar(vs.length)
 const label=line(document.body,'button',code)
 label.className='pin zone'
 label.title=use+' · '+bcr+'% / '+far+'%'
 label.style.borderLeft='5px solid #'+color.toString(16).padStart(6,'0')
 line(label,'small',use.replace('特定','').replace('專用區','')+' · 建蔽 '+bcr+'% · 容積 '+far+'%')
 label.hidden=true
 label.onclick=()=>inspectLand(face)
 face.label=label
 face.anchor=new T.Vector3(center.x,3,-center.y)
}
parcel('世貿','世貿',[[206,86],[440,6],[466,130],[260,202],[208,210]])
parcel('特倉3A','特倉3',[[270,215],[482,139],[528,259],[272,351]])
parcel('特倉3A','特倉3',[[278,369],[536,277],[571,373],[284,479]])
parcel('特倉3B','特倉3',[[295,496],[578,395],[612,494],[510,530],[318,530]])
parcel('特貿7','特貿7',[[320,541],[511,541],[614,503],[653,620],[379,715]])
parcel('特貿7','特貿7',[[380,723],[657,628],[690,719],[410,818]])
parcel('特貿7C','特貿7',[[417,840],[697,744],[746,882],[467,979]])
parcel('特倉2A','特倉2',[[740,739],[966,661],[1008,781],[785,856]])
parcel('特貿5D','特貿5',[[787,859],[1009,784],[1023,828],[802,901]])
parcel('特貿4A','特貿4',[[510,63],[700,0],[746,128],[555,194]])
parcel('特貿4A','特貿4',[[559,205],[748,140],[781,230],[591,296]])
parcels.visible=false
function drawLand(){
 const active=port.visible&&parcels.visible
 $('legend').hidden=!active
 const taken=[]
 window.zoneBoxes=taken
 for(const f of parcels.children){
  const p=f.anchor.clone().project(camera),x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2
  f.label.hidden=!active||p.z>1||p.z< -1||x<102||x>innerWidth-102||y<(innerWidth<720?145:105)||y>innerHeight-45||(x<255&&y>innerHeight-110)||taken.some(([a,b])=>Math.abs(a-x)<200&&Math.abs(b-y)<49)
  if(!f.label.hidden){
   taken.push([x,y])
   f.label.style.left=x+'px'
   f.label.style.top=y+'px'
  }
 }
}
function inspectLand(f){
 const {code,use,bcr,far}=f.userData
 for(const o of parcels.children)o.material.opacity=o===f?1:.65
 document.body.classList.add('panel')
 const d=$('detail')
 d.replaceChildren()
 line(d,'h2',code+' · '+use)
 line(d,'p','建蔽率 '+bcr+'%　容積率 '+far+'%')
 line(d,'small','高雄多功能經貿園區特定區細部計畫 · 亞灣 2.0 · 民國 112 年 10 月。依示意圖人工對位，非地籍界線。後續個案變更待核對。')
 for(const [page,title] of [[20,'圖 2-2-1　分區示意圖'],[49,'表 6-1-1　建蔽率與容積率']]){
  const a=line(d,'a',title+' ↗')
  a.href=plan+'#page='+page
  a.target='_blank'
  d.append(document.createElement('br'))
 }
 d.parentElement.scrollTop=0
 draw()
}
function landMode(on){
 document.body.classList.toggle("land",on)
 parcels.visible=on
 blocks.visible=true
 $('land').classList.toggle('on',on)
 $('land').textContent=on?'關閉分區':'土地用途'
 document.body.classList.remove('panel')
 $('detail').replaceChildren()
 if(on){
  $('paper').classList.remove('on')
  if(!port.visible)focus(origin,800)
  else draw()
 }else draw()
}
$('land').onclick=()=>{
 if(+$('area').value!==9){openLand=true;load(9);return}
 landMode(!parcels.visible)
}
const requestedArea=Number(new URLSearchParams(location.search).get('area'))
load(requestedArea>=1&&requestedArea<=38?requestedArea:9)
