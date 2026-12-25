// Sun position for the model origin, origin[6] N origin[5] E, Taiwan time (UTC+8).
const RAD=Math.PI/180
function sunAt(date,minutes){
 const [y,m,d]=date.split('-').map(Number)
 const days=Date.UTC(y,m-1,d)/86400000-10957.5+(minutes-480)/1440
 const g=(357.529+.98560028*days)*RAD
 const q=280.459+.98564736*days
 const l=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*RAD
 const e=(23.439-.00000036*days)*RAD
 const ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))
 const dec=Math.asin(Math.sin(e)*Math.sin(l))
 const hour=((280.46062+360.98564737*days+origin[5])*RAD)-ra
 const lat=origin[6]*RAD
 const altitude=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour))
 const east=-Math.cos(dec)*Math.sin(hour)
 const north=Math.sin(dec)*Math.cos(lat)-Math.cos(dec)*Math.cos(hour)*Math.sin(lat)
 return {altitude:altitude/RAD,azimuth:(Math.atan2(east,north)/RAD+360)%360,x:east,y:Math.sin(altitude),z:-north}
}
