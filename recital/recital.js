(() => {
'use strict'
const list = window.PROGRAM
const $ = id => document.getElementById(id)
const all = selector => Array.from(document.querySelectorAll(selector))
const player = new window.RecitalPlayer($('player')), wave = $('wave'), canvas = wave.querySelector('canvas')
const pane = $('scorePane'), paper = $('paper'), live = $('live')
const clip = (x, lo, hi) => Math.min(hi,Math.max(lo,x))
const len = t => Math.max(0,Math.floor(t))
const clock = t => Math.floor(len(t)/60) + ':' + String(len(t)%60).padStart(2,'0')
function icon(el,name,title) {
  el.querySelector('use').setAttribute('href','#i-'+name)
  el.setAttribute('aria-label',title)
  el.title=title
}
function action(parent,className,label,fn) {
  const node=document.createElement('button')
  node.className=className
  node.type='button'
  node.addEventListener('click',fn)
  node.setAttribute('aria-label',label)
  parent.append(node)
  return node
}
function latest(a, t, test){
  let lo=0, hi=a.length-1
  while(lo<hi){
    const mid=Math.ceil((lo+hi)/2)
    if(test(a[mid]) <= t) lo=mid
    else hi=mid-1
  }
  return lo
}
let piece=list[0], playing=false, sequence=false, loadId=0
let lineNo=-1, markNo=-1, section=-1, lyricKey='', loop=-1, lastBar=-1
let frame=0, waveId=-1, waveImage, mask, waitMessage=0, followUntil=0, inView=true
const current=()=>player.currentTime||0
const lines=()=>piece.lines
const position=(t)=>latest(piece.chapters,t+.001,c=>c[2])
const rangeEnd=(idx)=>piece.chapters[idx+1]?.[2]??piece.length

const labelBar=n=>n===0?'弱起':'第 '+n+' 小節'
function suppress(){
  clearTimeout(waitMessage)
  $('status').textContent=''
}
function note(text,secs=0){
  suppress()
  $('status').textContent=text
  if(secs) waitMessage=setTimeout(suppress,secs*1000)
}
function drawWave(force=false){
  const px=clip(devicePixelRatio||1,1,3)
  const w=Math.floor(canvas.clientWidth*px),h=Math.floor(canvas.clientHeight*px)
  if(w<1 || h<1)return
  if(!force && canvas.width===w && canvas.height===h && waveImage)return
  canvas.width=w
  canvas.height=h
  function bars(color){
    const cv=document.createElement('canvas')
    cv.width=w
    cv.height=h
    const ctx=cv.getContext('2d')
    ctx.fillStyle=color
    const count=Math.round(w/(px*3.8)),size=w/count,bar=Math.max(1,Math.round(size*.53))
    const values=piece.wave,L=values.length
    for(let i=0;i<count;i++){
      const begin=Math.floor(i*L/count),end=Math.ceil((i+1)*L/count)
      let y=0
      for(let j=begin;j<end;j++)y=Math.max(y,values[j]||0)
      const height=Math.max(2*px,.94*h*y/100)
      ctx.fillRect(Math.round(size*i),Math.round((h-height)/2),bar,Math.round(height))
    }
    return cv
  }
  waveId=-1
  waveImage=bars('rgba(255,245,230,.48)')
  mask=bars('#f5cd99')
  paint(current())
}
function paint(t){
  if(!waveImage)return
  const fraction=clip(t/piece.length,0,1)
  const w=Math.round(fraction*canvas.width)
  if(w===waveId)return
  waveId=w
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(waveImage,0,0)
  if(w>0)ctx.drawImage(mask,0,0,w,canvas.height,0,0,w,canvas.height)
  $('needle').style.left=fraction*100+'%'
}
function showWords(t) {
  const ch=piece.chapters[section]?.[1]||'前奏'
  const p=piece.phrases
  const i=p.length?latest(p,t+.17,a=>a[1][0]):-1
  let text, key, sung=0
  if(i>=0 && t>=p[i][1][0]-.17 && t<Math.min((p[i+1]?.[1][0]??Infinity)-.17,p[i][2]+.94)){
    text=p[i][0]
    sung=p[i][1].filter(x=>x<=t+.04).length
    key='l'+i+'-'+sung
  } else {
    const quiet=ch==='前奏'||ch==='間奏'||ch==='尾奏'
    text=quiet?'鋼琴'+ch:'人聲與鋼琴　·　'+ch
    key='t'+text
  }
  if($('libretto').open)followWords(key[0]==='l'?i:-1)
  if(key===lyricKey)return
  lyricKey=key
  if(key[0]==='l'){
    live.className='live words'+(text.length>14?' long':'')
    const across=document.createElement('span')
    const dim=document.createElement('span')
    dim.className='soon'
    dim.textContent=text.slice(sung)
    across.textContent=text.slice(0,sung)
    across.append(dim)
    live.replaceChildren(across)
  } else {
    live.className='live'
    live.textContent=text
  }
}
const groups=new Map()
let change=0,primed=0
function primeScore(){
  if(primed===piece.id||navigator.connection?.saveData)return
  primed=piece.id
  const entries=piece.lines
  const firstSung=latest(entries,piece.begin,line=>line[1][0][1])
  const targets=new Set([entries[firstSung][0][0],entries.at(-1)[0][0]])
  for(const group of targets)loadGroup(piece.id,group).catch(()=>{})
}
player.addEventListener('playing',primeScore)
async function loadGroup(id,group){
  const key=id+'-'+group
  if(groups.has(key)){
    const existing=groups.get(key)
    groups.delete(key)
    groups.set(key,existing)
    return existing
  }else{
    const p=fetch('systems/'+key+'.bin').then(r=>{
      if(!r.ok)throw new Error('Score')
      return r.arrayBuffer()
    }).catch(e=>{groups.delete(key);throw e})
    groups.set(key,p)
    if(groups.size>7)groups.delete(groups.keys().next().value)
  }
  return groups.get(key)
}
async function paintLine(index,serial){
  const sheet=$('line')
  const id=piece.id
  const [[group,start,size,w,h],measures]=lines()[index]
  const title=piece.title+'，'+labelBar(measures[0][0])+'至'+labelBar(measures.at(-1)[0])
  if(!sheet.dataset.drawn){
    sheet.width=w
    sheet.height=h
    sheet.setAttribute('aria-label',title)
  }
  sheet.setAttribute('aria-busy','true')
  sheet.setAttribute('aria-label',title)
  const pending=()=>{
    if(serial!==change)return
    paper.classList.add('waiting')
    delete sheet.dataset.drawn
  }
  if(!groups.has(id+'-'+group))pending()
  const timer=setTimeout(pending,60)
  $('retryScore').hidden=true
  try{
    const view=await loadGroup(id,group)
    if(serial!==change)return
    if(view.byteLength<start+size)throw new Error('Score')
    const url=URL.createObjectURL(new Blob([new Uint8Array(view,start,size)],{type:'image/webp'}))
    const img=new Image()
    img.decoding='async'
    try{
      img.src=url
      await img.decode()
      if(serial!==change)return
      sheet.width=w
      sheet.height=h
      sheet.getContext('2d',{alpha:false}).drawImage(img,0,0,w,h)
      sheet.setAttribute('aria-label',title)
      sheet.dataset.drawn=id+'-'+index
      const upcoming=lines()[index+1]?.[0][0]
      if(upcoming!=null&&upcoming!==group&&!navigator.connection?.saveData)loadGroup(id,upcoming).catch(()=>{})
    }finally{URL.revokeObjectURL(url)}
  }catch{
    if(serial!==change)return
    groups.delete(id+'-'+group)
    sheet.width=w
    sheet.height=h
    const ctx=sheet.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,w,h)
    $('retryScore').hidden=false
  }finally{
    clearTimeout(timer)
    if(serial===change){
      sheet.setAttribute('aria-busy','false')
      paper.classList.remove('waiting')
    }
  }
}
$('retryScore').onclick=()=>paintLine(lineNo,++change)
paper.addEventListener('contextmenu',e=>e.preventDefault())
function displayLine(index){
  lineNo=index
  markNo=-1
  lastBar=-1
  const measures=lines()[index][1]
  paintLine(index,++change)
  $('lineCount').textContent='第 '+(index+1)+' / '+lines().length+' 行'
  $('before').disabled=index===0
  $('after').disabled=index===lines().length-1
  $('bars').replaceChildren()
  for(const [number,t,,left,right] of measures){
    const cell=action($('bars'),'measure','定位到'+labelBar(number),()=>seek(t))
    cell.title=labelBar(number)+' · '+clock(t)
    cell.style.left=left+'%'
    cell.style.width=(right-left)+'%'
  }
  pane.scrollLeft=0
  followUntil=0
}

function showScore(t){
  const scores=lines()
  const index=latest(scores,t+.0002,a=>a[1][0][1])
  if(index!==lineNo)displayLine(index)
  const measures=scores[index][1]
  const bi=latest(measures,t+.0002,m=>m[1])
  const [num,, ,left,right,points]=measures[bi]
  if(lastBar!==num || markNo!==section){
    if(lastBar!==num){
      paper.style.setProperty('--col',left+'%')
      paper.style.setProperty('--end',right+'%')
    }
    lastBar=num
    markNo=section
    $('which').textContent=piece.chapters[section][1]+' · '+labelBar(num)
  }
  const anchor=latest(points,t,p=>p[0])
  const [t1,x1]=points[anchor], [t2,x2]=points[anchor+1]||[t1+1,x1]
  const x=x1+(x2-x1)*clip((t-t1)/(t2-t1),0,1)
  paper.style.setProperty('--x',x+'%')
  if(!inView||performance.now()<followUntil||pane.scrollWidth<=pane.clientWidth+1)return
  const width=pane.clientWidth, at=x/100*paper.offsetWidth
  if(at < pane.scrollLeft+.07*width || at>pane.scrollLeft+.84*width)
    pane.scrollLeft=Math.max(0,at-.28*width)
}
function chooseLoop(index){
  loop=index
  const title=index<0?'循環本段':'關閉循環'
  $('loop').setAttribute('aria-pressed',String(index>=0))
  $('loop').setAttribute('aria-label',title)
  $('loop').title=title
  $('loop').querySelector('span').textContent=title
}
function show(t=current()) {
  t=clip(t,0,piece.length)
  const c=position(t)
  if(c!==section) {
    section=c
    Array.from($('chapters').children).forEach((el,i)=>el.setAttribute('aria-current',String(i===c)))
  }
  $('seek').value=String(t)
  const now=clock(t>=piece.length-.005?Math.round(piece.length):t)
  if($('current').textContent!==now){
    $('current').textContent=now
    $('seek').setAttribute('aria-valuetext',now+' / '+$('duration').textContent)
  }
  showWords(t)
  showScore(t)
  paint(t)
}
function move(t){
  t=clip(t,0,piece.length)
  player.currentTime=t
  show(t)
}
function seek(t){
  if(loop>=0 && position(t)!==loop)chooseLoop(position(t))
  followUntil=0
  move(t)
}
function tick(){
  if(!playing)return
  let t=current()
  if(loop>=0 && t>=rangeEnd(loop)-.014 && !player.seeking){
    t=piece.chapters[loop][2]
    move(t)
  } else show(t)
  frame=requestAnimationFrame(tick)
}
function reflect(state) {
  playing=state
  document.body.classList.toggle('playing',state)
  for(const id of ['play','miniPlay','wordsPlay'])icon($(id),state?'pause':'play',state?'暫停':'播放')
  cancelAnimationFrame(frame)
  if(state)frame=requestAnimationFrame(tick)
}
function play(){

  const request=loadId
  suppress()
  if(current()>piece.length-.08)move(0)
  reflect(true)
  player.play().catch(e=>{
    if(request!==loadId||e.name==='AbortError')return
    player.pause()
    reflect(false)
    note(e.name==='NotAllowedError'?'請再點一次播放。':'暫時無法播放，請重新載入。')
  })
}
function toggle(){
  if(playing){player.pause();reflect(false);show()}
  else if(player.error)load(current(),true)
  else play()
}

let wordNodes=[],activeWord=-1,wordsHold=0
function followWords(i){
  if(i===activeWord)return
  wordNodes[activeWord]?.removeAttribute('aria-current')
  activeWord=i
  const row=wordNodes[i]
  if(!row)return
  row.setAttribute('aria-current','true')
  if(performance.now()<wordsHold || $('verses').querySelector('.lyricRow:focus-visible')!==null)return
  const area=$('verses')
  if(row.offsetTop<area.scrollTop+25 || row.offsetTop+row.offsetHeight>area.scrollTop+area.clientHeight-25){
    area.scrollTop=row.offsetTop-Math.round(area.clientHeight*.34)
  }
}
function openWords(){
  const area=$('verses')
  const dlg=$('libretto')
  $('wordsTitle').textContent=piece.title
  $('wordsCredit').textContent=piece.credit
  area.replaceChildren()
  let lineGroup=''
  wordNodes=piece.phrases.map(([words,times],i)=>{
    const start=times[0]
    const label=piece.chapters[position(start+.01)][1]
    if(label!==lineGroup){
      const name=document.createElement('h3')
      name.textContent=label
      area.append(name)
      lineGroup=label
    }
    const btn=action(area,'lyricRow',words+'，'+clock(start),()=>{
      wordsHold=performance.now()+1750
      seek(Math.max(0,start-.09))
    })
    const stamp=document.createElement('span')
    stamp.className='mono'
    stamp.textContent=clock(start)
    const line=document.createElement('span')
    line.textContent=words
    btn.append(stamp,line)
    return btn
  })
  activeWord=-1
  wordsHold=0
  dlg.showModal()
  const nearest=latest(piece.phrases,current()+.17,x=>x[1][0])
  area.scrollTop=nearest>0?Math.max(0,wordNodes[nearest].offsetTop-area.clientHeight*.35):0
  showWords(current())
}
$('allWords').onclick=openWords
$('closeWords').onclick=()=>$('libretto').close()
$('libretto').addEventListener('click',e=>{
  const box=e.currentTarget.getBoundingClientRect()
  if(e.target===e.currentTarget&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))e.currentTarget.close()
})
for(const type of ['wheel','touchstart','touchmove'])$('verses').addEventListener(type,()=>wordsHold=performance.now()+4500,{passive:true})
function load(t,autoplay){
  ++loadId
  reflect(false)
  suppress()
  player.set(piece,t)
  $('edition').textContent=String(piece.id).padStart(2,'0')+' / '+String(list.length).padStart(2,'0')
  $('form').textContent=piece.form
  $('detail').textContent=piece.detail
  $('share').title='分享《'+piece.title+'》'
  if('mediaSession'in navigator && typeof MediaMetadata!=='undefined'){
    navigator.mediaSession.metadata=new MediaMetadata({title:piece.title,artist:'聲樂與鋼琴',album:'港台金曲新編'})
  }
  show(t)
  if(autoplay)play()
}
function select(index,autoplay){
  piece=list[(index+list.length)%list.length]
  $('notice').hidden=true
  if($('libretto').open)$('libretto').close()
  document.body.dataset.song=String(piece.id)
  $('jacket').dataset.cover=String(piece.id)
  $('songTitle').textContent=piece.title
  document.title=piece.title+' · 港台金曲新編'
  $('reference').textContent='參考'+piece.artist+'版'
  $('key').textContent=piece.key
  $('meter').textContent=piece.meter
  $('bpm').textContent=piece.bpm+' BPM'
  $('writer').textContent=piece.credit
  $('duration').textContent=clock(Math.round(piece.length))
  $('seek').max=String(piece.length)
  $('seek').setAttribute('aria-valuetext','0:00 / '+$('duration').textContent)
  lineNo=section=markNo=-1
  lyricKey=''
  chooseLoop(-1)
  $('chapters').replaceChildren()
  piece.chapters.forEach(([n,name,t],idx)=>{
    const btn=action($('chapters'),'chapter',name+'，'+clock(t),()=>{
      if(loop>=0)chooseLoop(idx)
      seek(t)
    })
    btn.textContent=name
    btn.title=labelBar(n)+' · '+clock(t)
  })
  all('.track').forEach((el,i)=>el.setAttribute('aria-current',String(piece.id===i+1)))
  drawWave(true)
  load(0,autoplay)
  if(new URLSearchParams(location.hash.slice(1)).get('song')!==String(piece.id)&&(piece.id!==1||location.hash)){
    history.replaceState(null,'','#song='+piece.id)
  }
}
function mini(){
  const open=document.body.classList.toggle('focused')
  icon($('focus'),open?'close':'full',open?'退出大譜面':'放大樂譜')
  $('focus').setAttribute('aria-expanded',String(open))
  document.querySelector('.stage').inert=open
  document.querySelector('footer').inert=open
  if(open)$('reader').scrollTop=0
  else if($('reader').getBoundingClientRect().top>innerHeight-90)$('reader').scrollIntoView()
  followUntil=0
  requestAnimationFrame(()=>show())
}
function setVolume(){
  const loud=player.muted?0:player.volume
  $('volume').value=String(Math.round(loud*100))
  $('volume').style.setProperty('--vol',Math.round(loud*100)+'%')
  icon($('mute'),loud?'volume':'mute',loud?'靜音':'開啟聲音')
}
player.addEventListener('playing',()=>{if(!player.paused){reflect(true);suppress()}})
player.addEventListener('waiting',()=>{
  if(playing){
    suppress()
    waitMessage=setTimeout(()=>{if(playing&&player.readyState<3)note('正在載入音訊…')},450)
  }
})
player.addEventListener('pause',()=>{
  if(playing&&player.paused&&!player.ended){suppress();reflect(false);show()}
})
player.addEventListener('timeupdate',()=>{
  if(!playing||document.hidden){
    if(loop>=0 && current()>=rangeEnd(loop)-.025 && playing && !player.seeking)move(piece.chapters[loop][2])
    else show()
  }
})
player.addEventListener('seeked',()=>show())
player.addEventListener('ended',()=>{
  if(loop>=0){move(piece.chapters[loop][2]);play()}
  else if(sequence&&piece.id<list.length)select(piece.id,true)
  else {reflect(false);suppress();show(piece.length)}
})
player.addEventListener('error',()=>{
  if(player.error){
    reflect(false)
    note('音訊載入失敗，請點播放重試。')
  }
})
list.forEach((s,i)=>{
  const b=action($('tracklist'),'track','播放'+s.title+'，'+s.voice,()=>{
    if(piece===s)toggle()
    else select(i,true)
  })
  b.innerHTML='<span class="cover" data-cover="'+s.id+'" aria-hidden="true"></span><span class="text"><b>'+s.title+'</b><small>'+s.artist+'版 · '+s.voice+'</small></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="mono">'+clock(Math.round(s.length))+'</span>'
})
for(const id of ['play','miniPlay','wordsPlay']) $(id).addEventListener('click',toggle)
$('previous').onclick=()=>select(piece.id-2,playing)
$('next').onclick=()=>select(piece.id,playing)
$('cue').onclick=()=>{
  chooseLoop(-1)
  const t=Math.max(0,piece.begin-.29)
  if(player.error)load(t,true)
  else{move(t);play()}
}
$('loop').onclick=()=>chooseLoop(loop>=0?-1:section)
$('before').onclick=()=>{if(lineNo>0)seek(lines()[lineNo-1][1][0][1])}
$('after').onclick=()=>{if(lineNo+1<lines().length)seek(lines()[lineNo+1][1][0][1])}
$('focus').onclick=mini
$('words').onclick=openWords
const scrollToSection=el=>el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
$('read').onclick=()=>{
  scrollToSection($('reader'))
  $('miniPlay').focus({preventScroll:true})
}
$('top').onclick=()=>{
  scrollToSection(document.body)
  $('play').focus({preventScroll:true})
}
$('auto').onclick=()=>{
  sequence=!sequence
  $('auto').setAttribute('aria-pressed',String(sequence))
  toast(sequence?'將依序播放至最後一首':'本曲結束後停止播放')
}
let noticeTimer
function toast(message){
  clearTimeout(noticeTimer)
  $('notice').textContent=message
  $('notice').hidden=false
  noticeTimer=setTimeout(()=>$('notice').hidden=true,2400)
}
$('share').onclick=async()=>{
  const shared=piece
  const title='《'+piece.title+'》 · 港台金曲新編'
  const url=location.origin+location.pathname+'#song='+piece.id
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){
    try{await navigator.share({title,text:title,url});return}
    catch(err){if(err.name==='AbortError')return}
  }
  try{
    await navigator.clipboard.writeText(url)
    if(piece===shared)toast('已複製《'+shared.title+'》的連結')
  }catch{
    window.prompt('複製這首歌的試聽連結',url)
  }
}
$('seek').addEventListener('input',e=>seek(Number(e.target.value)))
wave.addEventListener('pointermove',e=>{
  const box=wave.getBoundingClientRect(),pct=clip((e.clientX-box.left)/box.width,0,1)
  const at=pct*piece.length
  $('point').style.left=clip(pct*100,4,96)+'%'
  $('point').value=piece.chapters[position(at)][1]+' · '+clock(at)
  $('point').hidden=false
})
wave.addEventListener('pointerleave',()=>$('point').hidden=true)
wave.addEventListener('pointerup',e=>{if(e.pointerType==='touch')$('point').hidden=true})
$('mute').onclick=()=>{
  if(!player.volume){player.volume=.9;player.muted=false}
  else player.muted=!player.muted
  setVolume()
}
$('volume').oninput=e=>{
  player.muted=false
  player.volume=Number(e.target.value)/100
  setVolume()
}
player.addEventListener('volumechange',setVolume)
player.volume=.9
setVolume()
for(const type of ['touchstart','touchmove','wheel'])pane.addEventListener(type,()=>followUntil=performance.now()+2500,{passive:true})
window.addEventListener('keydown',e=>{
  if($('libretto').open){
    if(e.key===' '&&!e.target.matches('button')){e.preventDefault();toggle()}
    return
  }
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select,textarea'))return
  if(e.key==='Escape' && document.body.classList.contains('focused')){mini();return}
  if(e.key===' '&&!e.target.matches('button,a')){e.preventDefault();toggle()}
  else if(e.key==='ArrowRight'){e.preventDefault();seek(Math.min(current()+5,piece.length))}
  else if(e.key==='ArrowLeft'){e.preventDefault();seek(Math.max(current()-5,0))}
})
window.addEventListener('resize',()=>{drawWave();show()})
if('IntersectionObserver'in window)new IntersectionObserver(records=>{
  inView=records[0].isIntersecting
  if(inView)show()
}).observe(pane)
if('mediaSession'in navigator){
  for(const [name,fn]of Object.entries({play, pause:()=>player.pause(),previoustrack:()=>select(piece.id-2,true),nexttrack:()=>select(piece.id,true)})){
    try{navigator.mediaSession.setActionHandler(name,fn)}catch{}
  }
}
function followLink(){
  const link=new URLSearchParams(location.hash.slice(1))
  const n=Number(link.get('song'))
  const entry=list.find(a=>a.id===n)||list[0]

  select(entry.id-1,false)
  if(link.has('bar')){
    const num=Number(link.get('bar'))
    const measure=lines().flatMap(x=>x[1]).find(m=>m[0]===num)
    if(measure)seek(measure[1])
  }
}
window.addEventListener('hashchange',followLink)
followLink()
})()
