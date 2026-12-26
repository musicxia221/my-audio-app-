/* World presentation. The simulation receives an input only at a tile boundary.
 * Pointer paths, keyboard steps and the on-screen directional pad share this driver. */
const FieldView=(()=>{
 'use strict'
 const J=Journey,G=Saga
 const types={tune:'lyre',shop:'shop',rest:'fire',event:'talk',boss:'crown',elite:'hit',wild:'grass',note:'note'}
 const steps={ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',w:'up',s:'down',a:'left',d:'right'}
 const keys=e=>steps[e.key]||steps[e.key.toLowerCase()]
 const markerName=(s,p)=>p.type==='boss'?G.bosses[s.act][1]:p.type==='event'?['琴匠','月琴老人','船夫','火塘樂師'][s.act]:p.type==='elite'?'精英 · 指揮家':J.names[p.type]
 const mapName=s=>G.movements[s.act]
 function atlas(s,asset,icon,active){
   const f=s.field,progress=J.progress(s)
   const label=(p)=>p.type==='wild'?'尋找遭遇':p.type==='boss'?'領主之門':markerName(s,p)
   // Map symbols remain separately tappable when two sites share a doorstep.
   const pins=J.spots(s).map(p=>({p,x:p.x+.5,y:p.y+.5}))
   for(let t=0;t<20;t++){
     for(let i=0;i<pins.length;i++){
       const a=pins[i]
       for(const b of pins.slice(i+1)){
         const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001
         if(d>4.9)continue
         const weight=.5*(4.9-d)/d
         a.x-=dx*weight;a.y-=dy*weight;b.x+=dx*weight;b.y+=dy*weight
       }
       a.x=Math.min(J.W-2.5,Math.max(2.5,a.x));a.y=Math.min(J.H-2.5,Math.max(2.5,a.y))
     }
   }
   const badge=({p,x,y})=>`<button data-do="walk" data-spot="${p.id}" style="left:${100*x/J.W}%;top:${100*y/J.H}%" class="pin ${p.type}" aria-label="前往${label(p)}" title="${label(p)}" ${active?'':'disabled'}>${icon(types[p.type])}</button>`
   const benefit=p=>({tune:'開戰 +12 共鳴',wild:G.modern(s)&&J.progress(s)===2?G.C.guardians[s.act][1]:'草叢遇敵',boss:'奪回樂譜',shop:'買牌補血',rest:'休養調音',event:'劇情選擇',elite:'強化獎勵',note:'金幣 +8'})[p.type]
   const targets=[J.goal(s),...J.spots(s).filter(p=>!['boss','wild','note'].includes(p.type))]
   const notes=J.spots(s).filter(p=>p.type==='note').sort((a,b)=>J.distance(a,f)-J.distance(b,f))
   if(notes.length)targets.push(notes[0])
   return `<div class="atlas"><div class="atlasimg"><img src="${asset('field'+s.act)}" alt="${mapName(s)}俯視地圖">
     ${pins.map(badge).join('')}<i class="here-i" style="left:${100*(f.x+.5)/J.W}%;top:${100*(f.y+.5)/J.H}%"></i>
     </div>
     <div class="atlasguide"><b>${progress>=J.required(s)?'山門已開':'擊敗噪音獸　'+progress+' / '+J.required(s)}</b>
     <p>${active?'點地點帶路，按方向可隨時接手。':'白點是你所在的位置，回到野外後可選擇目的地。'}</p>
     ${targets.map(p=>`<button data-do="walk" data-spot="${p.id}" ${active?'':'disabled'}>${icon(types[p.type])}<span>${label(p)}</span><em>${benefit(p)}</em>${icon('next')}</button>`).join('')}
     <small>音符　${J.noteCount(s)} / 3　·　每枚可得 8 金幣<br>集滿後，本章每戰首回合護盾 +${G.modern(s)?4:8}</small></div></div>`
 }
 const hotkey={up:'↑',left:'←',right:'→',down:'↓'}
 const assetCache=new Map()
 function photo(id,asset){
   if(!assetCache.has(id)){
     const img=new Image()
     img.src=asset(id)
     assetCache.set(id,img)
   }
   return assetCache.get(id)
 }
 function mount({s,root,profile,asset,icon,button,save,onArrival,onEncounter,unlockAudio,toast}){
   const f=s.field,act=s.act,role=J.roles[s.face],level=J.areas[act]
   const scene=photo('field'+act,asset)
   const points=J.spots(s)
   const eligible=p=>J.active(s,p)
   const meter=J.progress(s),ready=meter>=J.required(s),master=G.C.who(s)
   const motion=profile.motion
   const fromMap=p=>'data-spot="'+p.id+'" data-do="walk"'
   const marker=p=>{
     const title=markerName(s,p)
     const info=p.type==='boss'?(ready?'山門已開':master?'需勝三場':'需勝兩場'):(p.type==='elite'?'精英戰':title)
     const cls=p.type==='boss'&&!ready?' locked':''
     const name=p.type==='note'?'領取音符':title
     return `<button class="spot ${p.type}${cls}" ${fromMap(p)} aria-label="前往${name}" title="${name}"><i>${icon(cls?'lock':types[p.type])}</i>${p.type==='note'?'':`<span>${info}</span>`}</button>`
   }
   const dpad=Object.keys(hotkey).map(k=>`<button class="go-${k}" data-dir="${k}" aria-label="向${{up:'上',left:'左',right:'右',down:'下'}[k]}移動">${icon('next')}</button>`).join('')
   root.innerHTML=`<section id="world" class="world field-${act}" aria-label="${mapName(s)}，可以使用方向鍵、WASD 或點選地面移動">
   <canvas id="terrain" aria-label="可行走的像素地圖"></canvas>
   <div class="field-glass"></div><div class="marks">${points.filter(p=>p.type!=='note').map(marker).join('')}</div>
   <div class="field-top">
    <button class="traveller" data-do="info" aria-label="查看角色、牌組與行旅造型">
     <span class="traveller-head ${master?'composer-head':'role'+s.face}"><img src="${asset(master?master.id:role.art)}" alt=""></span>
     <span class="traveller-info"><span><b>${master?master.name:role.name}</b><small>${icon('heart')} ${s.hp} / ${s.max}</small></span><i><i style="width:${s.hp/s.max*100}%"></i></i></span>
    </button>
    <div class="stock"><button data-do="info">${icon('coin')} <b id="field-money">${s.coins}</b></button><button data-do="map" aria-label="本章散落音符">${icon('note')} <b id="field-notes">${J.noteCount(s)} / 3</b></button></div>
    <button data-do="map" class="field-title"><small>${s.daily?'每日挑戰 · ':s.hard?'狂想 · ':''}第${G.numerals[act]}樂章</small><span>${mapName(s)}</span></button>
    <div class="field-nav">${button('deck','cards','查看牌組')}${button('map','map','完整地圖')}${button('help','book','行旅指南')}${button('audio',profile.sound?'volume':'mute',profile.sound?'關閉聲音':'開啟聲音')}${button('settings','gear','設定')}</div></div>
   <button id="taskpin" class="taskpin" data-do="guide-to" aria-label="${ready?'帶路至領主':'帶路至鳴音草'}">
     <span>${icon(ready?'crown':'grass')}</span><span><b>${ready?'前往山門，挑戰'+G.bosses[act][1]:master&&meter===2?'尋找'+G.C.guardians[s.act][1]:'擊敗噪音獸　'+meter+' / '+J.required(s)}</b>
     <small>${ready?(J.active(s,J.point(s,'rest'))?'營火可休養 · 行前可整備':'已找回 '+s.fragments+' 張樂譜碎片'):master&&meter===2?'鳴音草中 · 弱點 '+G.C.weakLabels[s.act]:'走進鳴音草 · 點地圖找補給'}</small></span><em>帶路${icon('next')}</em>
   </button>
   <div class="pad" role="group" aria-label="方向鍵">${dpad}<i></i></div>
   <div class="inst"><span><kbd>WASD</kbd> 移動</span><span>點擊地面行走</span><span><kbd>E</kbd> 互動</span></div>
   <button id="field-action" data-do="interact"></button>
   <button class="minimap" data-do="map" aria-label="開啟地圖"><canvas width="240" height="160"></canvas><span>${icon('map')} 地圖 <kbd>M</kbd></span></button>
   <div class="arrival" aria-live="polite"></div><div class="encounter" role="status"></div>
   </section>`
   const $=q=>root.querySelector(q)
   const wrap=$('#world'),cv=$('#terrain'),ctx=cv.getContext('2d',{alpha:false}),mini=$('.minimap canvas')
   const markers=Array.from(root.querySelectorAll('.spot')).map(el=>({el,p:J.point(s,el.dataset.spot)}))
   const controller=new AbortController()
   let tile,W,H,dpr,camX=0,camY=0,raf=0,lastDraw=-Infinity
   let occluders=[]
   let paused=s.phase!=='field',killed=false,travel=null,frame=0,queue=[],dest=null,held=[],tapped='',lastMove=0,close=null
   let dust=[],arrivalTimer=0,alarm=false,lockedIn=false,nearID='',updated=true
   let heroX=f.x,heroY=f.y,minikey=''
   let targetPath=[]
   const on=(el,ev,cb,opts={})=>el.addEventListener(ev,cb,{...opts,signal:controller.signal})
   function resize(){
     W=Math.max(1,wrap.clientWidth);H=Math.max(1,wrap.clientHeight)
     tile=Math.round(Math.max(W/34,H/20,Math.min(42,Math.max(29,W/12))))
     dpr=Math.min(2,devicePixelRatio||1)
     cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)
     ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false
     occluders=Array.from(root.querySelectorAll('.field-top>* , .taskpin, .inst, .minimap, .pad, #field-action'),el=>el.getBoundingClientRect()).filter(r=>r.width)
     for(const m of markers){
       m.el.hidden=false
       m.w=m.el.offsetWidth;m.h=m.el.offsetHeight
     }
     updated=true
     draw(performance.now())
   }
   const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
   const px=x=>Math.round((x+.5)*tile+camX),py=y=>Math.round((y+.5)*tile+camY)
   const rippleSeed=j=>Math.sin(j*187.17+2.718)*4235%1
   function sprite(img,x,y,height,shadow=true){
     const w=Math.round(height*img.width/img.height)
     if(shadow){
       ctx.fillStyle='#10132665';ctx.beginPath();ctx.ellipse(x,y,w*.35,height*.081,0,0,Math.PI*2);ctx.fill()
     }
     ctx.drawImage(img,Math.round(x-w/2),Math.round(y-height*.924),w,height)
   }
   const palettes=[
     ['#204c31','#327437','#519431','#9dc13c','#cbef68','#ffe17a'],
     ['#643626','#954429','#c96a2c','#f39b34','#ffe180','#fff3a1'],
     ['#21245c','#304587','#4164a0','#688ec4','#96ddeb','#fbe5ff'],
     ['#451830','#8d2837','#b7382c','#e86738','#ffa13b','#ffe67a']
   ]
   // Cached two-pose clumps of tall grass. The front blades are drawn again over the boots.
   const grassTiles=new Map()
   function tuft(x,y,frame){
     const i=(x*7+y*11)%19,k=i*2+frame
     if(grassTiles.has(k))return grassTiles.get(k)
     const a=document.createElement('canvas');a.width=38;a.height=37
     const g=a.getContext('2d'),col=palettes[act]
     const dot=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
     const rand=j=>Math.abs(rippleSeed(j+i*37))
     // Loose fans in staggered clumps leave the terrain visible between stalks.
     for(let j=0;j<8;j++){
       const u=j*39,cx=4+(j%3)*12+Math.floor(rand(u+1)*6)+(j>=6?4:0)
       const cy=13+Math.floor(j/3)*9+Math.floor(rand(u+2)*5)
       dot('#18321c66',cx-8,cy-3,16,4)
       dot(col[0],cx-5,cy-4,11,5)
       dot(col[1],cx-6,cy-4,13,3)
       const flower=rand(u+6)>.66
       for(let n=0;n<6;n++){
         const x=cx-5+2*n,y=cy-Math.floor(rand(u+7+n)*3)
         const height=5+Math.floor(rand(u+15+n)*7)+Math.floor(3-Math.abs(n-3))
         const tilt=Math.round((n-2.7)*1.86+1.35*rand(u+22+n))+frame
         const light=rand(u+28+n)>.45
         for(let m=0;m<height;m++){
           const ax=x+Math.round(tilt*m*m/height/height),w=m<height*.65?4:m<height-2?3:2
           dot(col[m<height*.25?0:m<height*.6?1:2],ax-1,y-m,w)
           if(m>2)dot(col[m>=height-1?4:light&&m>height*.52?3:2],ax-1,y-m,m>height-2?1:2)
         }
         if(flower&&n===2){
           dot(col[3],x+tilt-2,y-height-1,3,4)
           dot(col[5],x+tilt-2,y-height-2,2,4);dot('#ffefb1',x+tilt-1,y-height-3)
         }
       }
     }
     grassTiles.set(k,a);return a
   }
   const green=p=>p.type==='wild'&&eligible(p)
   function miniDraw(){
     const a=[f.x,f.y,scene.complete,J.noteCount(s)].join()
     if(a===minikey)return
     minikey=a
     const g=mini.getContext('2d')
     if(scene.naturalWidth)g.drawImage(scene,0,0,240,160)
     g.fillStyle='#0015175a';g.fillRect(0,0,240,160)
     for(const p of points.filter(eligible)){
       const x=p.x*5+2,y=p.y*5+2
       g.fillStyle='#101727';g.fillRect(x-5,y-5,10,10)
       g.fillStyle=({tune:'#7dfff4',note:'#ffd16a',boss:'#ffb743',wild:'#afffb0',event:'#e9b8ff',shop:'#62e7ed',rest:'#ff8a54',elite:'#f84f42'})[p.type]
       g.fillRect(x-3,y-3,6,6)
     }
     g.beginPath();g.arc(f.x*5+2.5,f.y*5+2.5,6,0,Math.PI*2);g.fillStyle='white';g.fill();g.lineWidth=2;g.strokeStyle='#112326';g.stroke()
   }
   function note(p,t){
     const x=px(p.x),y=py(p.y)-tile*.32+Math.sin(t*.004+p.x)*tile*.09
     if(x<-tile||x>W+tile||y<0||y>H+tile)return
     const scale=Math.max(1,Math.round(tile/22))
     ctx.save();ctx.translate(x,y)
     const ray=ctx.createRadialGradient(0,0,1,0,0,tile*.7)
     ray.addColorStop(0,'#ffda5ce6');ray.addColorStop(1,'#ffbf1700')
     ctx.fillStyle=ray;ctx.fillRect(-tile,-tile,tile*2,tile*2)
     ctx.scale(scale,scale)
     for(const [c,n] of [['#4a2e23',2],['#ffb431',1],['#fff3a0',0]]){
       ctx.fillStyle=c;ctx.fillRect(-1-n,-8-n,2+2*n,13+2*n)
       ctx.fillRect(-4-n,3-n,5+2*n,4+2*n);ctx.fillRect(-5-n,4-n,5+2*n,2+2*n)
       ctx.fillRect(1-n,-8-n,3+2*n,3+2*n);ctx.fillRect(3-n,-7-n,2+2*n,4+2*n)
     }
     ctx.fillStyle='#fff7c4';ctx.fillRect(-7,-6,5,1);ctx.fillRect(-5,-8,1,5);ctx.fillRect(6,4,2,2)
     ctx.restore()
   }
   function particles(t){
     if(!motion)return
     const color=['#ffef96','#fff5b2','#a8f4ff','#ffc35a'][act]
     for(let i=0;i<40;i++){
       const x=((i*573.8+t*.008+Math.sin(i+t*.0007)*12)%W),y=H-((i*325.1+t*(act===3?.04:.014))%H)
       ctx.globalAlpha=.35+.33*Math.sin(i*1.5+t*.002)
       ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),i%3?2:4,i%4?3:5)
     }
     ctx.globalAlpha=1
     for(let j=0;j<level.ripples.length;j++){
       const [a,b]=level.ripples[j],x=px(a),y=py(b)
       if(x<-tile||x>W+tile||y<-tile||y>H+tile)continue
       for(let i=0;i<4;i++){
         const phase=((t/1650+i*.27+j*.5)%1)
         ctx.fillStyle=act===3?'#fff4a2':'#e5fbff';ctx.globalAlpha=Math.sin(phase*Math.PI)*.65
         ctx.fillRect(Math.round(x+tile*.75*Math.cos(i+j*8)+tile*.22*phase),Math.round(y+.5*tile*Math.sin(j+i*14)+tile*.2*phase),3+Math.round(phase*tile*.23),2)
       }
     }
     ctx.globalAlpha=1
     for(const pt of dust){
       const d=(t-pt.t)/480
       if(d<0||d>=1)continue
       for(let k=0;k<4;k++){
         ctx.fillStyle=pt.color;ctx.globalAlpha=(1-d)*.8
         ctx.fillRect(px(pt.x)+Math.round(Math.cos(k*4)*tile*d*.56),py(pt.y)-Math.round((.1+Math.sin(d*Math.PI)*(pt.leaf?.6:.24))*tile),3+k%3,3+k%3)
       }
     }
     dust=dust.filter(d=>t-d.t<480);ctx.globalAlpha=1
   }
   function resetMinimap(){
     minikey='';miniDraw()
   }
   // Frame the hero away from the controls at map edges. The out-of-bounds
   // strip reflects and darkens the scenery without adding walkable squares.
   function scenery(){
     const w=J.W*tile,h=J.H*tile
     const xs=[[camX,1]],ys=[[camY,1]]
     if(camX>0)xs.push([camX,-1])
     if(camX+w<W)xs.push([camX+2*w,-1])
     if(camY>0)ys.push([camY,-1])
     if(camY+h<H)ys.push([camY+2*h,-1])
     for(const [x,sx] of xs)for(const [y,sy] of ys){
       ctx.save()
       ctx.translate(x,y);ctx.scale(sx,sy)
       ctx.drawImage(scene,0,0,w,h)
       ctx.restore()
     }
     if(xs.length+ys.length===2)return
     const edge=(x,y,x1,y1)=>{
       const grad=ctx.createLinearGradient(x,y,x1,y1)
       grad.addColorStop(0,'#05181100');grad.addColorStop(.42,'#05181191');grad.addColorStop(1,'#051511ed')
       ctx.fillStyle=grad;ctx.fillRect(0,0,W,H)
     }
     if(camX>0)edge(camX+tile,0,0,0)
     if(camX+w<W)edge(camX+w-tile,0,W,0)
     if(camY>0)edge(0,camY+tile,0,0)
     if(camY+h<H)edge(0,camY+h-tile,0,H)
   }
   // Small in-world harp with two cel states. Position is the same tile
   // used by movement, map navigation and interaction.
   const harpCels=[0,1].map(frame=>{
     const shape=document.createElement('canvas')
     shape.width=36;shape.height=36
     const g=shape.getContext('2d')
     const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
     const black='#252035',wood='#a35a2b',gold='#e9b957',shine='#fff3a2'
     rect(4,31,28,4,'#263b415f');rect(7,29,22,5,black)
     rect(9,29,18,3,'#6c4560');rect(11,29,14,2,'#d39b50')
     rect(10,26,16,4,black);rect(12,27,12,2,gold)
     for(let i=0;i<6;i++){
       const x=9+i*3
       rect(x,8+i%3,1,18-i%3,i%2===frame?'#92ffe6':shine)
     }
     for(let side=0;side<2;side++){
       const k=side?-1:1,base=side?26:5
       for(let j=6;j>=0;j--){
         const x=base+k*Math.floor((j-1)**2*.29),y=4+3*j
         rect(x-1,y,6,6,black);rect(x,y+1,4,4,wood)
         rect(x+1,y+1,2,4,side?gold:shine)
       }
       rect(base-2,3,8,7,black);rect(base,4,4,5,gold)
       rect(base+1,3,2,3,shine)
       rect(base+1,1,2,3,frame?shine:'#83fdf2')
     }
     rect(9,8,18,4,black);rect(10,9,16,2,gold)
     rect(14,6,8,7,black);rect(15,7,6,5,'#17747a')
     rect(16,7,3,3,'#9affe1');rect(17,7,1,1,'#fff')
     return shape
   })
   function draw(time){
     if(killed)return
     const t=motion?time:0
     const portrait=H>W,focusY=portrait?.52:.55
     const sx=(heroX+.5)*tile,sy=(heroY+.5)*tile
     const side=portrait?Math.min(W*.39,tile*4):Math.min(W*.28,tile*4.5)
     const above=Math.min(H*focusY,portrait?155+tile*2.1:115+tile*2.1)
     const below=Math.min(H*.30,portrait?209:tile*3.4)
     camX=Math.round(clamp(clamp(W*.5-sx,W-J.W*tile,0),side-sx,W-side-sx))
     camY=Math.round(clamp(clamp(H*focusY-sy,H-J.H*tile,0),above-sy,H-below-sy))
     if(!scene.naturalWidth){
       ctx.fillStyle='#123432';ctx.fillRect(0,0,W,H)
       return
     }
     scenery()
     for(const z of points.filter(green)){
       for(const cell of z.tiles){
         const seed=cell.x*31+cell.y*47
         const x=px(cell.x)+Math.round(tile*.137*rippleSeed(seed)),y=py(cell.y)+Math.round(tile*.14*rippleSeed(seed+1))
         if(x<-tile||x>W+tile||y<-tile||y>H+tile)continue
         ctx.drawImage(tuft(cell.x,cell.y,(Math.floor(t/460+cell.x*.22+cell.y*.3)&1)),Math.round(x-.62*tile),Math.round(y-.67*tile),Math.ceil(1.26*tile),Math.ceil(1.23*tile))
       }
     }
     if(queue.length){
       for(let j=0;j<targetPath.length;j++){
         const [u,v]=targetPath[j]
         if(j%2&&j<targetPath.length-1)continue
         const x=px(u),y=py(v),r=j===targetPath.length-1?.17*tile:.075*tile
         ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle='#7042249c';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#fffac6';ctx.fill()
       }
     }
     for(const spot of points)if(spot.type==='note'&&eligible(spot))note(spot,t)
     const people=points.filter(p=>['event','elite','tune'].includes(p.type)&&eligible(p))
     people.push({x:heroX,y:heroY,type:'self'})
     people.sort((p,q)=>p.y-q.y)
     for(const actor of people){
       const x=px(actor.x),y=py(actor.y)+Math.round(tile*.22)
       if(x<-2*tile||x>W+2*tile||y<0||y>H+2*tile)continue
       if(actor.type==='tune'){
         sprite(harpCels[Math.floor(t/730)%2],x,y,Math.round(tile*1.56))
       }else if(actor.type==='elite'){
         sprite(Actors.enemy(Math.floor(t/430)%2),x,y+Math.sin(t*.004)*3,Math.round(tile*1.74))
       }else if(actor.type==='event'){
         sprite(Actors.body(3,[1,3],'down',0,t%4300>4100),x,y,Math.round(tile*1.73))
       }else{
         const h=Math.round(1.97*tile)
         ctx.save()
         ctx.beginPath();ctx.ellipse(x,y,tile*.55,tile*.23,0,0,2*Math.PI)
         ctx.strokeStyle='#fff3a2';ctx.lineWidth=2;ctx.stroke()
         ctx.fillStyle='#ffdf6129';ctx.fill()
         ctx.restore()
         sprite(Actors.body(s.face,s.look,f.dir,frame,t%3700>3520),x,y,h)
         if(J.grass(s,Math.round(heroX),Math.round(heroY))>=0){
           ctx.drawImage(tuft(f.x,f.y,1),2,18,32,15,Math.round(x-tile*.5),Math.round(y-tile*.30),tile,Math.round(tile*.47))
         }
         const lift=y-h+Math.round(3*Math.sin(t/247))
         ctx.fillStyle='#503523';ctx.beginPath();ctx.moveTo(x-9,lift-7);ctx.lineTo(x,lift+4);ctx.lineTo(x+9,lift-7);ctx.fill()
         ctx.fillStyle='#ffdf84';ctx.beginPath();ctx.moveTo(x-6,lift-6);ctx.lineTo(x,lift+1);ctx.lineTo(x+6,lift-6);ctx.fill()
       }
     }
     particles(t)
     for(const {el,p,w,h} of markers){
       const at=px(p.x),offset=['event','elite','tune'].includes(p.type)?1.62:p.type==='wild'?1.12:p.type==='boss'?1.45:1.2
       const shift=(p.type==='wild'&&J.grass(s,f.x,f.y)===p.area)||J.distance(f,p)<2
       const left=Math.round(clamp(at,8+w/2,W-8-w/2)),y=py(p.y)-Math.round(tile*(offset+(shift?1.04:0)))
       const obscured=occluders.some(r=>left+w*.5>r.left-6&&left-w*.5<r.right+6&&y>r.top-6&&y-h<r.bottom+6)
       const hidden=at < (p.type==='wild'?-tile*.65:0)||at>W+(p.type==='wild'?tile*.65:0)||y<h+6||y>H-6||obscured||!eligible(p)
       if(el.hidden!==hidden)el.hidden=hidden
       if(hidden)continue
       el.style.transform='translate('+left+'px,'+y+'px) translate(-50%,-100%)'
       el.classList.toggle('closeby',shift)
     }
     miniDraw()
   }
   function updateHUD(force=false){
     close=dest?null:J.near(s)
     const g=J.grass(s,f.x,f.y)
     const id=dest?'walking':close?.id||((g>=0&&f.noise>0)?'inside':'guide')
     if(nearID===id&&!force)return
     nearID=id
     const label=close?(close.type==='boss'&&!ready?'查看山門':markerName(s,close)):id==='inside'?'繼續搜索':dest?'停止帶路':ready?'前往山門':'尋找鳴音草'
     const short=close?'互動':id==='inside'?'搜索':dest?'停下':'帶路'
     const el=$('#field-action')
     el.dataset.kind=close?.type||id
     el.setAttribute('aria-label',label)
     el.innerHTML=`<kbd>${close?'E':dest?'Esc':'E'}</kbd><i>${icon(close?types[close.type]:dest?'close':'compass')}</i><span>${label}</span><small>${short}</small>`
     wrap.classList.toggle('has-near',!!close||id==='inside'||!!dest)
     wrap.classList.toggle('navigating',!!dest)
   }
   function alert(msg,time=2400){
     if(killed)return
     const el=$('.arrival')
     el.textContent=msg;el.classList.add('visible')
     clearTimeout(arrivalTimer)
     arrivalTimer=setTimeout(()=>el.classList.remove('visible'),time)
   }
   function stop(cancelMotion=false){
     held=[];tapped='';queue=[];targetPath=[];dest=null
     if(cancelMotion&&!alarm){heroX=f.x;heroY=f.y;frame=0;travel=null}
     for(const el of root.querySelectorAll('[data-dir]'))el.classList.remove('pressed')
     if(!killed)updateHUD(true)
   }
   function footfall(d,t){
     if(killed||paused||alarm||s.phase!=='field')return
     const fromX=f.x,fromY=f.y,fromDir=f.dir
     const result=G.step(s,d)
     lastMove=t
     if(!result){
       if(fromDir!==f.dir)save()
       if(queue.length||dest)stop()
       updated=true;return
     }
     travel={t,fromX,fromY,result,ms:motion?(dest?99:128):90}
     updated=true
     if(result.encounter){
       alarm=true;queue=[];targetPath=[];held=[];tapped='';dest=null
       wrap.classList.add('busy')
     }
     if(result.collected){
       const n=J.noteCount(s)
       $('#field-money').textContent=s.coins;$('#field-notes').textContent=n+' / 3'
       Music.chord([1,4,5][n-1]);Music.fx(n===3?'combo':'coin')
       alert(n===3?'三音合鳴 · 本章每戰首回合護盾 +'+(master?4:8):'拾得音符 · 金幣 +8　'+n+' / 3')
       resetMinimap()
     }else if(result.area>=0&&f.noise===1){Music.fx('rustle');alert('草叢有動靜，繼續走動⋯',1150)}
     else if(motion&&f.steps%2===0)Music.fx('step')
     if(motion)dust.push({x:fromX,y:fromY,t,color:result.area>=0?palettes[act][4]:'#ffe1a1',leaf:result.area>=0})
     save()
   }
   function encounter(){
     lockedIn=true
     $('.arrival').classList.remove('visible')
     if(!motion){onEncounter();return}
     wrap.classList.add('spotted')
     const veil=$('.encounter')
     veil.style.setProperty('--focus-x',px(f.x)+'px')
     veil.style.setProperty('--focus-y',py(f.y)-tile*.8+'px')
     veil.style.setProperty('--banner-y',py(f.y)>H*.63?'26%':'66%')
     veil.innerHTML=`<span class="alertbang" style="left:${px(f.x)}px;top:${py(f.y)-tile*1.86}px">!</span><div><small>遭 遇 戰</small><b>${s.b.name}</b></div>`
     Music.fx('incoming')
     arrivalTimer=setTimeout(()=>{if(!killed)onEncounter()},860)
   }
   function complete(){
     const r=travel.result
     heroX=f.x;heroY=f.y;travel=null;frame=0
     if(r.encounter){encounter();return}
     if(dest&&!queue.length){
       const a=dest
       dest=null;targetPath=[]
       if(!['walk','note','wild'].includes(a.type)){
         if(J.active(s,a)&&J.distance(f,a)<2){updateHUD(true);onArrival(a.id);return}
       }
     }
     updateHUD()
   }
   function loop(t){
     if(killed)return
     raf=requestAnimationFrame(loop)
     if(paused||document.hidden||lockedIn)return
     if(travel){
       const u=Math.min(1,Math.max(0,(t-travel.t)/travel.ms))
       heroX=travel.fromX+(f.x-travel.fromX)*u;heroY=travel.fromY+(f.y-travel.fromY)*u
       frame=motion&&u>.12&&u<.86?(f.steps%2?1:3):0
       if(u>=1)complete()
       updated=true
       if(killed||paused)return
     }
     if(!travel&&!alarm){
       const d=tapped||held.at(-1)||queue[0]
       if(d&&t-lastMove>72){
         if(!tapped&&!held.length){queue.shift();targetPath.shift()}
         tapped=''
         footfall(d,t)
       }
     }
     if(updated||motion&&t-lastDraw>=48){
       draw(t);lastDraw=t;updated=false
     }
   }
   function begin(d){
     if(alarm||paused||killed||!J.directions[d])return
     unlockAudio()
     queue=[];targetPath=[];dest=null
     if(!held.includes(d))held.push(d)
     tapped=d
     root.querySelector('[data-dir="'+d+'"]')?.classList.add('pressed')
     updateHUD()
   }
   function end(d){
     held=held.filter(k=>k!==d)
     root.querySelector('[data-dir="'+d+'"]')?.classList.remove('pressed')
   }
   function routeTo(point){
     if(killed||paused||alarm||!point||s.phase!=='field')return false
     unlockAudio();stop(true)
     const path=J.hunt(s,point)
     if(path===null){alert('這裡無法通行，請點選草地或小路',1500);return false}
     if(point.type!=='walk'&&point.type!=='note'&&point.type!=='wild'&&path.length)path.pop()
     if(!path.length){
       if(!['walk','wild','note'].includes(point.type))onArrival(point.id)
       return true
     }
     dest=point;queue=path
     let x=f.x,y=f.y
     targetPath=path.map(d=>{const [dx,dy]=J.directions[d];x+=dx;y+=dy;return [x,y]})
     updateHUD(true);updated=true
     return true
   }
   function walk(id){
     const p=J.point(s,id)
     if(p&&eligible(p))routeTo(p)
   }
   function interact(){
     if(alarm||paused||killed)return
     if(dest){stop(true);updated=true;return}
     close=J.near(s)
     if(close){stop(true);onArrival(close.id);return}
     const g=J.grass(s,f.x,f.y)
     routeTo(g>=0?J.point(s,'wild'+g):J.goal(s))
   }
   let pressed=''
   const pad=$('.pad')
   const release=()=>{if(pressed)end(pressed);pressed=''}
   on(pad,'pointerdown',e=>{
     const d=e.target.closest('[data-dir]')?.dataset.dir
     if(!d||e.button!==0)return
     e.preventDefault();pad.setPointerCapture(e.pointerId)
     release();pressed=d;begin(d)
   })
   on(pad,'pointermove',e=>{
     if(!pressed)return
     const d=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-dir]')?.dataset.dir
     if(d&&d!==pressed){release();pressed=d;begin(d)}
   })
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(pad,ev,release)
   on(pad,'click',e=>{
     const d=e.target.closest('[data-dir]')?.dataset.dir
     if(d&&e.detail===0){begin(d);end(d)}
   })
   on(cv,'click',e=>{
     if(alarm||paused)return
     const box=cv.getBoundingClientRect()
     const x=Math.floor((e.clientX-box.left-camX)/tile),y=Math.floor((e.clientY-box.top-camY)/tile)
     const spot=points.find(p=>eligible(p)&&p.type!=='wild'&&p.x===x&&(p.y===y||p.y===y+1))
     if(spot){routeTo(spot);return}
     const grass=J.grass(s,x,y)
     if(grass>=0){walk('wild'+grass);return}
     // Buildings and trees intercept movement. Clicking the facade targets its doorstep.
     if(!J.open(act,x,y)){
       const p=points.find(p=>eligible(p)&&['shop','boss','rest'].includes(p.type)&&Math.abs(p.x-x)<=3&&p.y-y>=0&&p.y-y<=5)
       if(p){routeTo(p);return}
     }
     routeTo({x,y,type:'walk'})
   })
   on(window,'keyup',e=>{const d=keys(e);if(d)end(d)})
   on(window,'blur',()=>stop(true))
   on(document,'visibilitychange',()=>{if(document.hidden)stop(true);else updated=true})
   on(window,'resize',resize)
   if(!scene.complete){
     on(scene,'load',()=>{updated=true;resetMinimap();draw(performance.now())})
     on(scene,'error',()=>toast('地圖未能載入，請重新整理頁面'))
   }
   resize();updateHUD(true)
   raf=requestAnimationFrame(loop)
   return {walk,routeTo,interact,alert,
     pause(active){
       if(active&& !paused)stop(true)
       paused=active
       if(!active){updated=true;lastDraw=-Infinity;updateHUD(true)}
     },
     key(e){
       if(alarm||paused||killed)return
       const d=keys(e)
       if(d){e.preventDefault();if(!e.repeat)begin(d);return true}
       if(e.key==='Escape'&&dest){stop(true);updated=true;return true}
       return false
     },
     get busy(){return alarm},
     destroy(){
       killed=true;cancelAnimationFrame(raf);clearTimeout(arrivalTimer);controller.abort()
     }
   }
 }
 return {mount,atlas,markerName,photo,types}
})()
