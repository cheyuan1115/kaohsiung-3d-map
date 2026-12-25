const southPark={
 '復興四路2號':{name:'高軟南區 B 棟'},
 '復興四路10號':{name:'高軟南區 C 棟'},
 '復興四路12號':{name:'高軟南區 A 棟'}
}
const northSites=[
 {name:'智崴資訊科技',ids:['1N9E34QS61'],numbers:[9],anchor:[269,145],source:'https://www.brogent.com/zh-TW/contact-person.html'},
 {name:'復興四路11號',ids:['1NA9L4QSG3'],numbers:[11],anchor:[388,92]},
 {name:'復興四路17、19、21號',ids:['1NAKK4QS1J','1NATK4QS4J','1NAB84QRWD'],numbers:[17,19,21],anchor:[460,171]}
]
function modelInfo(el,model){
 if(!model)return
 line(el,'p','測繪模型高度 '+model.h+' 公尺 · '+model.id)
 line(el,'small','國土測繪中心 BUILD_H'+(model.hull?' · 外框採凸包':'')+(model.rv?' · 待複核':''))
}
function northInfo(site,model){
 if(!model)model=portModels.find(item=>site.ids.includes(item[1].id))?.[1]
 document.body.classList.add('panel')
 const d=$('detail')
 d.replaceChildren()
 line(d,'h2',site.name)
 line(d,'p','前鎮區 · 高軟北區')
 for(const num of site.numbers)line(d,'div','復興四路'+num+'號')
 line(d,'p','特定倉儲轉運專用區 · 特倉3A（示意）')
 const button=line(d,'button','查看街廓管制')
 button.onclick=()=>{
  if(!parcels.visible)landMode(true)
  const v=new T.Vector3((site.anchor[0]-351.4)*.551,0,(site.anchor[1]-351)*.551)
  const f=parcels.children.filter(o=>o.userData.code==='特倉3A').sort((a,b)=>a.anchor.distanceTo(v)-b.anchor.distanceTo(v))[0]
  if(f)inspectLand(f)
 }
 for(const [,entry] of portModels)if(site.ids.includes(entry.id))modelInfo(d,entry)
 line(d,'small','依市府門牌定位。建物高度與樓層分開記錄。')
 const a=line(d,'a',' 查看來源 ↗')
 a.href=site.source||'https://maps.nlsc.gov.tw/'
 a.target='_blank'
 d.parentElement.scrollTop=0
}
function parkInfo(el,r){
 const info=+$('area').value===9&&southPark[r[0]]
 if(!info)return
 line(el,'h2',info.name)
 line(el,'small','立體外框及高度採國土測繪中心三維建物資料。')
 const a=line(el,'a',' 查看園區外觀 ↗')
 a.href='https://www.bip.gov.tw/CP/5414'
 a.target='_blank'
}