// 高軟南區。座標以 PHOTO2 18 級拼圖裁切左上角 (508,574) 為基準。
// 以 BUILDX 校準地面外緣，保留 A 棟中庭、B 棟圓弧及 C 棟退縮。
const southPark={
 '復興四路2號':{name:'高軟南區 B 棟',rings:[
  [[200,397],[307,359],[321,401],[223,437],[219,426],[208,430],[201,432],[194,431],[188,428],[183,423],[181,416],[182,409],[186,403],[192,400]],
  [[307,359],[331,350],[340,376],[346,375],[351,394],[321,401]]
 ]},
 '復興四路10號':{name:'高軟南區 C 棟',rings:[
  [[368,333],[410,318],[432,381],[390,396]]
 ]},
 '復興四路12號':{name:'高軟南區 A 棟',rings:[
  [[445,299],[584,255],[599,300],[566,310],[562,299],[487,324],[491,336],[461,346]],
  [[462,346],[491,336],[500,366],[476,375],[482,392],[502,386],[509,405],[490,412]],
  [[599,300],[615,347],[592,355],[589,346],[573,352],[566,310]],
  [[482,392],[593,356],[591,348],[613,341],[629,381],[491,429]]
 ]}
}
// 北區一樓門牌不代表只有一層。保留測繪外框及獨立查詢資訊。
const northSites=[
 {name:'智崴資訊科技',numbers:[9],outline:[[127,145],[198,119],[204,112],[304,74],[343,190],[294,208],[287,196],[247,207],[242,191],[252,185],[242,163],[219,169],[219,179],[148,203]],anchor:[269,145],source:'https://www.brogent.com/zh-TW/contact-person.html'},
 {name:'復興四路11號',numbers:[11],outline:[[346,70],[374,54],[398,45],[408,46],[433,120],[370,141]],anchor:[388,92]},
 {name:'復興四路17、19、21號',numbers:[17,19,21],outline:[[378,165],[519,112],[542,180],[401,233]],anchor:[460,171]}
]
function northInfo(site){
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
 line(d,'small','依市府門牌落點與國土測繪中心建物輪廓配對。門牌未列分層，5 公尺僅供定位，日照陰影待核。')
 const a=line(d,'a',' 查看來源 ↗')
 a.href=site.source||'https://maps.nlsc.gov.tw/'
 a.target='_blank'
 d.parentElement.scrollTop=0
}
function southWings(points,ids){
 const site=northSites.find(n=>n.outline.some(([u,v])=>points.some(([x,z])=>Math.hypot(x-(u-351.4)*.551,z-(v-351)*.551)<1.1)))
 if(site){
  const ring=site.outline.map(([u,v])=>[(u-351.4)*.551,(v-351)*.551])
  return [[ring,ids,site]]
 }
 const spec=ids.map(i=>southPark[rows[i]?.[0]]).find(Boolean)
 if(!spec)return [[points,ids]]
 return spec.rings.map(ring=>[ring.map(([u,v])=>[(u-351.4)*.551,(v-351)*.551]),ids,spec])
}
function parkInfo(el,r){
 const info=+$('area').value===9&&southPark[r[0]]
 if(!info)return
 line(el,'h2',info.name)
 line(el,'small','依國土測繪中心空照及建物圖描繪。樓高依最高門牌推估，未核實屋頂設備及各翼高度。')
 const a=line(el,'a',' 查看園區外觀 ↗')
 a.href='https://www.bip.gov.tw/CP/5414'
 a.target='_blank'
}