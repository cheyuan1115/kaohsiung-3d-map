// NLSC PHOTO2 and BUILDX, z18 x218668 y114164, crop (1360,1030)
// rotated clockwise 20 degrees. Anchor roof edges to the cadastral basemap
// building outlines to remove the apparent eastward roof displacement.
const tracedRoofs={
 63:[[98,276,123,276,123,285,149,285,149,263,200,263,200,285,249,285,249,320,193,320,193,338,162,338,162,321,131,321,131,329,98,329]],
 58:[[98,339,122,339,122,348,150,348,150,368,181,368,181,385,149,385,149,399,98,399],
     [195,346,249,346,249,386,198,386,198,407,151,407,151,387,195,387]],
 66:[[290,285,340,285,340,263,391,263,391,300,380,300,380,338,354,338,354,322,290,322]],
 67:[[441,265,492,265,492,286,543,286,543,322,490,322,490,300,476,300,476,338,449,338,449,300,441,300]],
 64:[[290,347,342,347,342,370,385,370,385,405,342,405,342,399,290,399],
     [390,368,441,368,441,346,456,346,456,385,441,385,441,407,390,407],
     [460,367,492,367,492,347,543,347,543,400,491,400,491,406,460,406]],
 69:[[584,285,634,285,634,265,687,265,687,285,711,285,711,277,737,277,737,332,709,332,709,322,675,322,675,338,650,338,650,322,584,322]]
}
function splitRoofs(){
 const result=[]
 for(const [i,entry] of harbor.buildings.entries()){
  if(!tracedRoofs[i]){result.push(entry);continue}
  const pieces=tracedRoofs[i].map(coords=>{
   const ring=[]
   for(let j=0;j<coords.length;j+=2){
    const u=coords[j]+290,v=coords[j+1]+259
    ring.push([.551*(.939693*u+.34202*v),.551*(-.34202*u+.939693*v)])
   }
   return [ring,[]]
  })
  for(const id of entry[1]){
   const r=rows[id]
   const point=pos(r)
   const dist=([ring])=>Math.min(...ring.map(([x,z],k)=>{
    const [a,b]=ring[(k+1)%ring.length]
    const dx=a-x,dz=b-z
    const f=T.MathUtils.clamp(((point.x-x)*dx+(point.z-z)*dz)/(dx*dx+dz*dz),0,1)
    return Math.hypot(point.x-x-f*dx,point.z-z-f*dz)
   }))
   const nearest=pieces.reduce((a,b)=>dist(a)<dist(b)?a:b)
   nearest[1].push(id)
  }
  result.push(...pieces)
 }
 return result
}
