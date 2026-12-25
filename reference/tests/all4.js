let bad=[];const T=(k)=>{const t=details.innerHTML;if(/undefined|NaN|null|Infinity/.test(t))bad.push(k)};
for(const a of [AREA]){openArea(a);
projects.forEach((p,i)=>{if(projectArea(i)!==a)return;focusProject(i);T('F'+p[0]);if(registered[p[0]]>(homes[p[0]]||[1e9,0])[0]+(homes[p[0]]||[0,0])[1])bad.push('over '+p[0])});
zones.forEach((z,i)=>{if(zoneRegion(i)===a){showZone(i);T('Z'+i)}});
amenityLabels.forEach((l,i)=>{if(facilityArea(i)===a){l.label.click();T('A'+i)}});
enterTool(tools.price);projects.forEach((p,i)=>{if(projectArea(i)===a&&tenure[p[0]]){showPrice(i,p[4][0],3);T('P'+p[0]);showPrice(i,null,0);T('Q'+p[0])}});
blockNames.forEach((b,i)=>{if(areaOf('blocks')(i)===a){showBlock(i);T('B'+i)}});
setSellView(true);listProgress();T('S');const w=document.querySelector('#sellList').textContent;if(/undefined|NaN/.test(w))bad.push('list');setSellView(false);switchLand(false)}
console.log('RESULT bad '+bad.length+' '+bad.slice(0,8).join('|')+'END')
