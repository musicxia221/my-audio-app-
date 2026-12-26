/* Chord SAGA · Orthogonal field simulation. One tile is 32 painted pixels.
 * Coordinates always refer to the tile under the character's feet.
 * The simulation has no animation clock. Waiting never triggers a battle.
 */
const Journey=(()=>{
 'use strict'
 const W=48,H=32
 const roles=[
   {name:'弦月',title:'月琴師',art:'hero',max:76,power:2,armor:2,style:'對子重奏',
    skill:'每組同點數牌，最強的一張再奏一次。',bonus:'開戰獲得 10 共鳴。',voice:'我聽見了，藏在風裡的另一個聲部。',focus:'對子',dye:0},
   {name:'赤嶽',title:'戰鼓師',art:'drummer',max:90,power:6,armor:0,style:'滿奏爆發',
    skill:'打滿四張，攻擊 +7、護盾 +3。',bonus:'每場首擊攻擊 +8。',voice:'山不肯回答，就敲到它回聲為止。',focus:'四張',dye:1},
   {name:'青篁',title:'竹笛師',art:'flautist',max:66,power:1,armor:4,style:'花色護盾',
    skill:'每奏出一種花色，獲得 2 點護盾。',bonus:'每張 6 或 K 多造成 5 傷害。',voice:'風過竹林，萬籟都能與我合奏。',focus:'四色',dye:2}
 ]
 const outfits=['行裝','斗笠','風帽']
 const dyes=['松青','朱砂','靛藍','藤紫']
 const directions={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}
 const names={tune:'試音臺',shop:'樂器行',rest:'營火',event:'旅人',boss:'領主之門',elite:'精英',wild:'鳴音草',note:'散落音符'}
 // A continuous collision mask traced to the individual riverbanks, trees, buildings and bridges.
 const raw=[
  {start:[7,26,'right'],shop:[11,9],rest:[38,27],event:[16,17],boss:[40,9],elite:[33,22],
   wild:[[9,25,5,3],[15,12,6,4],[36,14,4,4],[33,24,3,3]],notes:[[7,14],[22,22],[35,12]],
   ripples:[[27,8],[28,7],[27,15],[27,17],[28,18],[28,21],[27,26],[26,29]],
   rows:{
    7:'11-12 17-19 40-41',8:'10-19 39-41',9:'6-20 39-41',10:'6-24 39-41',
    11:'6-41',12:'5-23 31-42',13:'6-22 35-42',14:'6-12 15-22 36-43',
    15:'6-11 15-21 35-42',16:'5-11 16-24 36-42',17:'5-9 16-25 36-42',
    18:'6-9 15-24 36-42',19:'7-24 32-34 36-42',20:'7-23 30-41',
    21:'7-23 30-40',22:'5-24 30-40',23:'5-39',24:'5-24 30-36 39-42',
    25:'4-24 30-35 41-42',26:'4-20 30-37 40-42',27:'4-17 33-41',
    28:'4-14 34-36',29:'3-9',30:'2-5',31:'2-3'
   }},
  {start:[42,29,'left'],shop:[41,16],rest:[10,25],event:[15,12],boss:[10,9],elite:[27,21],
   wild:[[37,26,4,2],[18,19,5,4],[24,10,5,3],[9,15,4,3]],notes:[[41,17],[12,27],[32,11]],
   ripples:[[27,9],[31,8],[29,8]],
   rows:{
    5:'9-10',6:'8-11 22-23 37-38',7:'8-11 22-23 36-38',8:'8-11 23-24 34-37',
    9:'7-13 23-36',10:'7-13 23-32',11:'7-9 11-15 17-21 23-32',
    12:'8-9 11-20 24-32',13:'8-19 24-34',14:'6-17 25-34',15:'5-16 25-45',
    16:'5-16 24-44',17:'6-12 15-20 25-42',18:'7-12 16-35 37-42',
    19:'7-12 16-30 38-43',20:'7-29 38-43',21:'8-28 39-43',
    22:'9-28 38-42',23:'9-17 20-24 27-28 38-42',24:'5-17 20-28 37-41',
    25:'5-39',26:'6-14 16-39',27:'7-14 17-20 23-40',28:'11-13 24-42',
    29:'9-11 24-37 41-44',30:'25-29 41-45',31:'43-46'
   }},
  {start:[7,9,'down'],shop:[5,16],rest:[14,26],event:[31,16],boss:[41,27],elite:[25,24],
   wild:[[9,13,3,4],[11,19,6,3],[28,21,6,3],[19,26,5,3]],notes:[[6,5],[43,10],[17,28]],
   ripples:[[12,5],[17,9],[19,13],[28,12],[24,9],[28,4],[33,3],[35,9],[40,4],[38,10],[20,14]],
   rows:{
    4:'5-6',5:'5-7',6:'6-7',7:'6-45',8:'6-9 44-46',9:'7-8 44-46',
    10:'7-8 42-46',11:'7-9 40-45',12:'8-10 38-42',13:'8-11 35-39',
    14:'8-11 32-36',15:'8-11 30-34',16:'4-11 21-32',17:'4-28',
    18:'3-27',19:'2-27',20:'2-31',21:'1-9 13-35',22:'1-7 14-34',
    23:'1-5 15-32',24:'2-5 16-33',25:'3-5 18-34',26:'3-7 12-16 19-34',
    27:'4-16 19-42',28:'5-43',29:'7-43',30:'8-28 30-43',31:'10-28 30-41'
   }},
  {start:[23,29,'up'],shop:[8,20],rest:[39,24],event:[32,18],boss:[23,5],elite:[12,13],
   wild:[[18,25,4,3],[25,20,4,4],[12,21,5,3],[33,13,4,3]],notes:[[12,8],[42,22],[35,6]],
   ripples:[[7,9],[15,10],[19,11],[30,10],[33,9],[42,9]],
   rows:{
    3:'22-25',4:'13-16 19-28 31-34',5:'11-16 19-28 31-37',
    6:'10-37',7:'10-12 21-26 35-37',8:'10-12 21-26 36-38',
    9:'10-12 21-26 36-38',10:'10-12 21-26 36-38',11:'10-12 21-26 36-38',
    12:'10-13 20-26 35-39',13:'10-13 16-28 33-39',
    14:'11-13 16-28 33-40',15:'11-27 33-40',16:'11-27 32-40',17:'12-39',
    18:'12-38',19:'8-37',20:'6-29 31-35 40-43',21:'7-17 19-29 31-34 40-43',
    22:'6-18 22-28 31-43',23:'7-18 21-28 32-38 42-44',24:'7-8 11-29 33-42',
    25:'12-27 33-39',26:'10-28 32-38',27:'10-14 17-38',28:'9-20 22-24 27-36',
    29:'14-20 22-24 27-32',30:'22-24',31:'22-24'
   }}
 ]
 const key=(x,y)=>y*W+x
 const inside=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&Number.isInteger(x)&&Number.isInteger(y)
 const areas=raw.map((data,act)=>{
   const mask=new Uint8Array(W*H),zone=new Int8Array(W*H).fill(-1)
   for(const [y,row] of Object.entries(data.rows)){
     for(const s of row.split(' ')){
       const [left,right]=s.split('-').map(Number)
       for(let x=left;x<=right;x++)mask[key(x,+y)]=1
     }
   }
   const spots=[]
   for(const type of ['boss','shop','rest','event','elite']){
     const [x,y]=data[type]
     spots.push({x,y,id:type,type})
   }
   const [x,y]=[[19,20],[28,16],[20,18],[21,16]][act]
   spots.push({x,y,id:'tune',type:'tune'})
   data.wild.forEach(([left,top,w,h],area)=>{
     const tiles=[]
     for(let y=top;y<top+h;y++)for(let x=left;x<left+w;x++)if(mask[key(x,y)]){
       zone[key(x,y)]=area
       tiles.push({x,y})
     }
     const radius=p=>Math.hypot(p.x-left-(w-1)/2,p.y-top-(h-1)/2)
     const center=tiles.reduce((a,b)=>radius(a)<=radius(b)?a:b)
     spots.push({...center,type:'wild',id:'wild'+area,area,tiles})
   })
   data.notes.forEach(([x,y],i)=>spots.push({x,y,type:'note',id:'note'+i,i}))
   return {mask,zone,spots,spawn:data.start,ripples:data.ripples}
 })
 const open=(act,x,y)=>inside(x,y)&&!!areas[act]?.mask[key(x,y)]
 const point=(s,id)=>areas[s.act].spots.find(p=>p.id===id)
 const required=s=>Number.isInteger(s.maestro)?3:2
 const progress=s=>Math.min(required(s),Math.max(0,s.wins-(required(s)+1)*s.act))
 const active=(s,spot)=>{
   const f=s.field
   if(!f||!spot)return false
   if(spot.type==='tune'&&!Number.isInteger(s.maestro))return false
   if(spot.type==='wild'||spot.type==='elite')return progress(s)<required(s)-(spot.type==='elite'&&Number.isInteger(s.maestro)?1:0)&&!f.done.includes(spot.id)
   if(spot.type==='boss')return true
   if(spot.type==='shop')return true
   return !f.done.includes(spot.id)
 }
 const spots=s=>areas[s.act].spots.filter(p=>active(s,p))
 function initialize(s){
   const [x,y,dir]=areas[s.act].spawn
   s.field={act:s.act,x,y,dir,steps:0,done:[],grace:0,grass:-1,noise:0,roll:(s.seed+Math.imul(s.act+1,370327))>>>0,source:'',shelf:null}
   s.phase='field'
 }
 function restore(s){
   const f=s.field
   if(!f||f.act!==s.act||!open(s.act,f.x,f.y)||!Object.hasOwn(directions,f.dir)||
    !Array.isArray(f.done)||f.done.length>12||!f.done.every(k=>!!point(s,k))||
    !Number.isInteger(f.steps)||f.steps<0||!Number.isInteger(f.roll)||!Number.isInteger(f.grace)||!Number.isInteger(f.noise)||
    !Number.isInteger(f.grass)||!Array.isArray(s.look)||!Number.isInteger(s.look[0])||!outfits[s.look[0]]||!Number.isInteger(s.look[1])||!dyes[s.look[1]])throw Error('行旅存檔無效')
   return s
 }
 function rand(f){return ((f.roll=Math.imul(f.roll,1664525)+1013904223>>>0)/4294967296)}
 const grass=(s,x,y)=>{
   if(!inside(x,y)||progress(s)>=required(s))return -1
   const n=areas[s.act].zone[key(x,y)]
   return n>=0&&!s.field.done.includes('wild'+n)?n:-1
 }
 const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
 function near(s){
   const f=s.field
   return spots(s).filter(p=>!['wild','note'].includes(p.type)&&distance(f,p)<=(p.type==='boss'?2:1)).sort((a,b)=>distance(f,a)-distance(f,b))[0]
 }
 function move(s,dir){
   if(s.phase!=='field'||!Object.hasOwn(directions,dir))return null
   const f=s.field,[dx,dy]=directions[dir],x=f.x+dx,y=f.y+dy
   f.dir=dir
   if(!open(s.act,x,y)||areas[s.act].spots.some(p=>(p.type==='event'||p.type==='elite')&&p.x===x&&p.y===y&&active(s,p)))return null
   f.x=x;f.y=y;f.steps++;s.walked=(s.walked||0)+1
   const protectedStep=f.grace>0
   if(protectedStep)f.grace--
   const collected=spots(s).find(p=>p.type==='note'&&p.x===x&&p.y===y)
   const area=grass(s,x,y)
   if(collected){
     f.done.push(collected.id)
     s.coins+=8
     s.melody=(s.melody||0)+1
   }
   const result={x,y,dir,collected,area}
   if(area<0||protectedStep){
     f.grass=-1;f.noise=0
   }else{
     if(f.grass!==area){f.grass=area;f.noise=0;f.threshold=2+Math.floor(rand(f)*3)}
     f.noise++
     if(f.noise>=f.threshold)result.encounter='wild'+area
   }
   return result
 }
 // Breadth-first path with a second pass through active grass only where necessary.
 function route(s,target,avoid=true){
   const f=s.field,{x,y}=target
   if(!open(s.act,x,y))return null
   const from=key(f.x,f.y),to=key(x,y),area=grass(s,x,y),seen=new Int16Array(W*H).fill(-1)
   const queue=[from];seen[from]=from
   for(const p of spots(s))if((p.type==='event'||p.type==='elite')&&key(p.x,p.y)!==to)seen[key(p.x,p.y)]=-2
   for(let j=0;j<queue.length;j++){
     const here=queue[j]
     if(here===to)break
     for(const [dx,dy] of Object.values(directions)){
       const nx=here%W+dx,ny=Math.floor(here/W)+dy,k=key(nx,ny)
       if(!open(s.act,nx,ny)||seen[k]!==-1)continue
       if(avoid){const g=grass(s,nx,ny);if(g>=0&&g!==area)continue}
       seen[k]=here;queue.push(k)
     }
   }
   if(seen[to]===-1)return avoid?route(s,target,false):null
   const path=[]
   for(let i=to;i!==from;i=seen[i]){
     const d=i-seen[i]
     path.push(d===1?'right':d===-1?'left':d===W?'down':'up')
   }
   return path.reverse()
 }
 function hunt(s,spot){
   const path=route(s,spot)
   if(!path||spot.type!=='wild')return path
   // A tap on a field of grass means to search it. Spiral within the patch,
   // always walking real adjacent steps; an encounter cancels the rest.
   let i=spot.x,j=spot.y
   const visited=new Set([key(i,j)])
   for(let t=0;t<10;t++){
     const opts=Object.entries(directions).filter(([,delta])=>grass(s,i+delta[0],j+delta[1])===spot.area)
     const choice=opts.find(([,d])=>!visited.has(key(i+d[0],j+d[1])))||opts[t%opts.length]
     if(!choice)break
     const [dir,[dx,dy]]=choice
     i+=dx;j+=dy;visited.add(key(i,j));path.push(dir)
   }
   return path
 }
 function goal(s){
   if(progress(s)>=required(s))return point(s,'boss')
   return spots(s).filter(p=>p.type==='wild').sort((a,b)=>distance(s.field,a)-distance(s.field,b))[0]
 }
 const noteCount=s=>s.field.done.filter(k=>k.startsWith('note')).length
 return {roles,outfits,dyes,directions,names,W,H,areas,initialize,restore,point,open,required,progress,active,spots,grass,near,move,route,hunt,goal,noteCount,distance}
})()
if(typeof module!=='undefined')module.exports=Journey
