'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const {sounds,txt,gallery}=JSON.parse($('#stageData').textContent)
const header=$('#nav'), menu=$('#menukey'), navlinks=$$('#navlinks a[href^="#"]'), lang=$('.swap')
const small=()=>matchMedia('(max-width:760px)').matches
const symbol=(target,key)=>{const el=target.querySelector('use'); if(el)el.setAttribute('href','#i-'+key)}
const clock=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.max(0,Math.floor(s%60))).padStart(2,'0')
const labelTime=t=>clock(Math.round(t))
const navHeight=()=>header.offsetHeight
let picked=1, partial='', menuUp=false
function setMenu(on){menuUp=on;menu.setAttribute('aria-expanded',String(on));symbol(menu,on?'cross':'menu');header.classList.toggle('open',on)}
menu.onclick=()=>setMenu(!menuUp)
document.addEventListener('click',e=>{if(menuUp &&(!header.contains(e.target)||e.target.closest('a')))setMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuUp){setMenu(false);menu.focus()}})
function navState(){
 header.classList.toggle('in',scrollY>30)
 const reading=$('#rprogress')
 if(reading)reading.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'
 let here=navlinks.filter(a=>$(a.hash)?.getBoundingClientRect().top<navHeight()+Math.min(225,innerHeight*.32)).at(-1)
 navlinks.forEach(a=>{a.classList.toggle('here',a===here);if(a===here)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 partial=here?.hash||''
 if(partial==='#music'&&$('#echoes')?.getBoundingClientRect().top<navHeight()+130)partial='#echoes'
 else if(partial==='#music'&&picked>1)partial='#song'+picked
}
let queued=false
function scrollCheck(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;navState()})}}
addEventListener('scroll',scrollCheck,{passive:true});addEventListener('resize',scrollCheck);addEventListener('pageshow',scrollCheck)
lang.onclick=()=>{lang.setAttribute('href',lang.getAttribute('href').split('#')[0]+partial)}
function moveTo(el,now=false){
 if(!el)return
 const motion=now||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'
 const top=el.getBoundingClientRect().top+scrollY-navHeight()-14
 scrollTo({top,behavior:motion})
}
const filters=$$('[data-select]'), rows=$$('.scene'), allopen=$('#allopen')
function openLabel(){if(!allopen)return
 const isOpen=rows.filter(r=>!r.hidden).every(r=>r.open)
 allopen.firstChild.nodeValue=(isOpen?txt.close:txt.open)+' '
 allopen.setAttribute('aria-expanded',String(isOpen))
 symbol(allopen,isOpen?'close':'plus')
}
filters.forEach(x=>x.onclick=()=>{
 filters.forEach(q=>q.setAttribute('aria-pressed',String(x===q)))
 rows.forEach(r=>r.hidden=x.dataset.select!=='all'&&x.dataset.select!==r.dataset.type)
 openLabel()
})
if(allopen)allopen.onclick=()=>{const change=allopen.getAttribute('aria-expanded')!=='true';rows.filter(r=>!r.hidden).forEach(r=>r.open=change);openLabel()}
rows.forEach(el=>el.addEventListener('toggle',openLabel))
const desk=$('.ondesk')
function choose(n,move=false,instant=false){
 if(n===0||!desk)return
 picked=n
 $$('[data-track]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.track===n)))
 $$('.song').forEach((s,k)=>s.hidden=k+1!==n)
 if(move)moveTo(small()?desk:$('#music'),instant)
}
$$('[data-track]').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.track)
 choose(n,small())
 history.replaceState(null,'','#song'+n)
 if(!audio.paused&&track!==n)start(n,version,0,chain)
})
$$('[data-lab]').forEach(b=>b.onclick=e=>{
 e.preventDefault()
 choose(+b.dataset.lab,true)
 history.replaceState(null,'',b.hash)
})
function deep(initial=false){
 const id=location.hash.slice(1)
 if(/^song[1-7]$/.test(id))choose(+id.slice(4),true,initial)
 if(/^scene([1-9]|1[0-3])$/.test(id)&&rows.length){
  const row=$('#'+id);if(row.hidden)filters[0].click();row.open=true
  moveTo(row,initial)
 }
 if(id==='echoes'&&$('#echoes'))moveTo($('#echoes'),initial)
 if(id==='listen'&&$('.music'))moveTo($('.music'),initial)
 scrollCheck()
}
addEventListener('hashchange',()=>deep())
if($('#textsize'))$('#textsize').onclick=e=>{
 const big=document.body.classList.toggle('large');e.currentTarget.textContent=big?txt.sm:txt.lg
 e.currentTarget.setAttribute('aria-pressed',String(big))
}
if($('#print'))$('#print').onclick=()=>window.print()
const dialog=$('#light')
if(dialog){
 let shown=0
 const show=n=>{
  shown=(n+gallery.length)%gallery.length
  const [key,id,label,alt,desc]=gallery[shown]
  $('#photo').src='assets/'+key+'.webp'
  $('#photo').alt=alt
  $('#ptitle').textContent=id+'　'+label
  $('#ptext').textContent=desc
  if(!dialog.open)dialog.showModal()
 }
 $$('[data-photo]').forEach(b=>b.onclick=()=>show(+b.dataset.photo))
 $('#pleft').onclick=()=>show(shown-1);$('#pright').onclick=()=>show(shown+1)
 $('#shut').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')show(shown-1);if(event.key==='ArrowRight')show(shown+1)})
}
const player=$('#player'),audio=$('#audio'),seek=$('#seek'),toggle=$('#toggle'), warning=$('.warning'),diff=$('#diff'),bars=$('.bars')
let track=0,version='v',chain=false,stamp=0,isScrubbing=false,offset=0,seekTo=null
const meta=()=>track?sounds[track][version]:sounds[0]
const heroall=$('#heroall'),select=$('#seqmode')
let loop=-1, loopFrame=0
function noteLoop(verse=-1){
 loop=verse
 cancelAnimationFrame(loopFrame)
 $$('[data-repeat]').forEach(el=>{
  const active=+el.dataset.repeat===track&&+el.dataset.verse===verse
  el.setAttribute('aria-pressed',String(active))
  el.closest('.singline').classList.toggle('repeat-on',active)
 })
 if(track)$('#version').textContent=txt[version]+' · '+(loop>=0?txt.repeating:chain?txt.all:txt.only)
 if(verse>=0)loopFrame=requestAnimationFrame(patrol)
}
function loopBoundary(){
 if(loop<0||!track||isScrubbing||audio.paused||audio.seeking||seekTo!==null)return
 const phrase=meta().lyr[loop]
 if(phrase&&audio.currentTime>=phrase[1]-.016)audio.currentTime=phrase[0]
}
function patrol(){
 if(loop<0||player.hidden||audio.paused)return
 loopBoundary()
 loopFrame=requestAnimationFrame(patrol)
}
function singAt(id,line,repeat=false){
 const m=id===track&&!player.hidden?version:(select?.value||'v')
 if(repeat&&loop===line&&track===id&&!player.hidden){noteLoop();return}
 const t=sounds[id][m].lyr[line][0]
 if(id===track&&m===version&&!player.hidden&&!audio.error){
  seekTo=null;audio.currentTime=t;noteLoop(repeat?line:-1);play();timeline()
 }else start(id,m,t,false,repeat?line:-1)
}
$$('[data-line]').forEach(el=>el.onclick=()=>singAt(+el.dataset.line,+el.dataset.verse))
$$('[data-repeat]').forEach(el=>el.onclick=()=>singAt(+el.dataset.repeat,+el.dataset.verse,true))
const staged=$$('[data-stagen]')
staged.forEach(row=>row.onclick=()=>{
 const id=+row.dataset.stagen,t=+row.dataset.at
 if(id===track&&version==='i'&&!player.hidden&&!audio.error){
   noteLoop();seekTo=null;audio.currentTime=t;play();timeline()
 }else start(id,'i',t,false)
})
function refreshTimes(mode){
 $$('[data-line]').forEach(b=>{
  const m=(+b.dataset.line===track&&!player.hidden)?version:mode
  b.querySelector('time').textContent=labelTime(sounds[+b.dataset.line][m].lyr[+b.dataset.verse][0])
 })
 $$('[data-time]').forEach(t=>t.textContent=labelTime(sounds[+t.dataset.time][mode].len))
 $$('[data-jump]').forEach(b=>{
   const m=(+b.dataset.jump===track&&!player.hidden)?version:mode
   const mark=sounds[+b.dataset.jump][m].cue[+b.dataset.index]
   b.querySelector('time').textContent=labelTime(mark[1])
 })
}
function relativeTime(item,src,dest,t){
 let k=0
 const a=item[src],b=item[dest]
 for(let j=0;j<a.cue.length;j++)if(a.cue[j][1]<=t)k=j
 const t0=a.cue[k][1], t1=a.cue[k+1]?.[1]??a.len
 const f0=b.cue[k][1], f1=b.cue[k+1]?.[1]??b.len
 return Math.max(0,Math.min(b.len-.25,f0+(f1-f0)*Math.max(0,(t-t0)/Math.max(.001,t1-t0))))
}
if(select)select.onchange=()=>{refreshTimes(select.value);if(!player.hidden&&track&&chain&&version!==select.value)diff.click()}
if(heroall)heroall.onclick=()=>{
 if(chain&&!player.hidden){pauseOrPlay();return}
 start(1,select.value,0,true)
}
function uiPlaying(){
 const on=!audio.paused&&!audio.ended
 symbol(toggle,on?'pause':'play');toggle.setAttribute('aria-label',on?txt.pause:txt.play)
 $$('[data-play]').forEach(b=>{
  const active=on&&+b.dataset.play===track&&(b.dataset.mode===version||!track)
  b.classList.toggle('active',active);symbol(b,active?'pause':'play')
  b.setAttribute('aria-pressed',String(active))
 })
 if(heroall){symbol(heroall,chain&&on?'pause':'play');heroall.setAttribute('aria-pressed',String(chain&&on))}
 if($('#continuous')){symbol($('#continuous'),chain&&on?'pause':'play');$('#continuous').setAttribute('aria-pressed',String(chain&&on))}
}
function timeline(){
 loopBoundary()
 const t=isScrubbing?+seek.value:audio.currentTime||0
 let len=meta().len
 if(Number.isFinite(audio.duration)&&audio.duration>0)len=audio.duration
 if(!isScrubbing)seek.value=String(t)
 $('#ct').textContent=audio.ended?labelTime(t):clock(t)
 seek.setAttribute('aria-valuetext',Math.floor(t/60)+txt.m+' '+Math.floor(t%60)+txt.s)
 const current=track&&!player.hidden?meta().cue.reduce((a,c,i)=>c[1]<=t+.02?i:a,0):-1
 $$('[data-jump]').forEach(b=>{
  const active=+b.dataset.jump===track&&+b.dataset.index===current
  if(active!==b.hasAttribute('aria-current')){if(active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}
 })
 $$('[data-echo]').forEach(b=>{
  const active=+b.dataset.echo===track&&+b.dataset.cueid===current
  if(active!==b.hasAttribute('aria-current')){if(active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}
 })
 const lyric=track&&!player.hidden?meta().lyr.findIndex(q=>q[0]<=t+.02&&q[1]>t+.02):-1
 $$('[data-line]').forEach(b=>{
  const active=+b.dataset.line===track&&+b.dataset.verse===lyric
  if(active!==b.hasAttribute('aria-current')){if(active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}
 })
 staged.forEach(b=>{
  const active=version==='i'&&+b.dataset.stagen===track&&+b.dataset.stageline===lyric&&t+.02>=+b.dataset.at
  if(active!==b.hasAttribute('aria-current')){if(active)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}
 })
 const filled=Math.floor((t/len)*bars.childElementCount)
 for(let k=0;k<bars.childElementCount;k++)bars.children[k].classList.toggle('lit',k<filled)
 if(track===0){
  const active=sounds[0].cue.filter(z=>z[1]<=t+.03).at(-1)
  $('#version').textContent=active?active[0]:''
 }
}
let bufferTimer
function busy(on){
 clearTimeout(bufferTimer)
 if(!on){player.removeAttribute('aria-busy');return}
 bufferTimer=setTimeout(()=>{
  if(!audio.paused&&!player.hidden&&!audio.error&&audio.readyState<3)player.setAttribute('aria-busy','true')
 },380)
}
;['waiting','loadstart','stalled','seeking','play'].forEach(ev=>audio.addEventListener(ev,()=>busy(true)))
;['playing','canplay','error','pause','ended','emptied'].forEach(ev=>audio.addEventListener(ev,()=>busy(false)))
function failed(n){if(n!==stamp||player.hidden)return
 warning.textContent=txt.err;warning.hidden=false;uiPlaying()
}
function play(){
 const n=stamp;warning.hidden=true
 const p=audio.play()
 if(p)p.catch(e=>{if(e.name!=='AbortError')failed(n)})
}
function pauseOrPlay(){
 if(!audio.paused){audio.pause();return}
 if(audio.error){start(track,version,0,chain);return}
 if(audio.ended)audio.currentTime=0
 play()
}
function setMediaInfo(){
 if(!('mediaSession'in navigator)||!('MediaMetadata'in window))return
 const album=document.title.split('｜')[0].trim().replace(/[·\s]*[故剧劇].*$/,'')
 const picture=['hero','act1','act1','skel','band','mist','last','last'][track]
 try{
  navigator.mediaSession.metadata=new MediaMetadata({
   title:track?sounds[track].title+' · '+txt[version]:txt.reel,
   artist:album,album,
   artwork:[{src:new URL('assets/'+picture+'.webp',document.baseURI).href,type:'image/webp'}]
  })
 }catch{}
}
function start(id,mode='v',from=0,sequence=false,verse=-1){
 stamp++;track=id;version=mode;chain=sequence;isScrubbing=false
 warning.hidden=true;player.hidden=false;document.body.classList.add('listening')
 const item=sounds[track], m=meta()
 $('#nowname').textContent=track?item.title:txt.reel
 $('#version').textContent=track?txt[version]+' · '+(chain?txt.all:txt.only):sounds[0].cue[0][0]
 noteLoop(verse)
 diff.disabled=track===0;diff.textContent=version==='v'?txt.switchi:txt.switchv
 diff.setAttribute('aria-label',txt.to+txt[version==='v'?'i':'v'])
 bars.replaceChildren(...m.wave.map(y=>{const el=document.createElement('i');el.style.height=Math.max(4,y*.81)+'%';return el}))
 $('#dt').textContent=labelTime(m.len);seek.max=m.len;seek.value=from
 if(select&&track){select.value=mode;refreshTimes(mode)}
 seekTo=from;audio.src='music/'+m.file+'.mp3'+(m.hash?'?v='+m.hash:'')
 if(from>0){try{audio.currentTime=from}catch{}}
 if(id)choose(id)
 setMediaInfo()
 play();timeline();uiPlaying()
}
audio.addEventListener('loadedmetadata',()=>{
 if(Number.isFinite(audio.duration)){seek.max=audio.duration;$('#dt').textContent=labelTime(audio.duration)}
 if(seekTo!==null&&seekTo>0&&Math.abs(audio.currentTime-seekTo)>.19)audio.currentTime=seekTo
 seekTo=null
})
audio.addEventListener('error',()=>{if(audio.hasAttribute('src'))failed(stamp)})
;['pause','playing','play'].forEach(x=>audio.addEventListener(x,uiPlaying))
audio.onplaying=()=>{if(loop>=0){cancelAnimationFrame(loopFrame);loopFrame=requestAnimationFrame(patrol)}}
audio.ontimeupdate=timeline
audio.onended=()=>{if(loop>=0&&track){audio.currentTime=meta().lyr[loop][0];play();return}if(chain&&track>0&&track<7){start(track+1,version,0,true)}else{chain=false;uiPlaying();if(track)$('#version').textContent=txt[version]}}
seek.oninput=()=>{if(loop>=0)noteLoop();isScrubbing=true;timeline()}
seek.onchange=()=>{if(loop>=0)noteLoop();audio.currentTime=+seek.value;isScrubbing=false;seekTo=null;timeline()}
seek.onblur=()=>{if(isScrubbing)seek.onchange()}
toggle.onclick=pauseOrPlay
$('#prev').onclick=()=>start(track===0?7:track===1?7:track-1,version,0,chain)
$('#next').onclick=()=>start(track===7?1:track+1,version,0,chain)
diff.onclick=()=>{
 if(!track)return
 const v=version==='v'?'i':'v'
 const t=audio.currentTime
 let at=audio.ended?0:relativeTime(sounds[track],version,v,t)
 const sing=loop>=0?loop:meta().lyr.findIndex(p=>p[0]<=t&&p[1]>t)
 if(sing>=0){
  const [a,b]=meta().lyr[sing],[x,y]=sounds[track][v].lyr[sing]
  at=x+(y-x)*Math.min(.98,Math.max(0,(t-a)/(b-a)))
 }
 start(track,v,at,chain,loop)
}
$('#hideplayer').onclick=()=>{
 ++stamp;noteLoop();audio.pause();audio.removeAttribute('src');audio.load()
 player.hidden=true;document.body.classList.remove('listening');chain=false;uiPlaying();timeline()
 if('mediaSession'in navigator){try{navigator.mediaSession.metadata=null}catch{}}
}
$$('[data-play]').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.play)
 if(!player.hidden&&n===track&&(version===b.dataset.mode||!n)){pauseOrPlay();return}
 if(n&&n===track&&!player.hidden&&version!==b.dataset.mode&&!audio.ended){diff.click();return}
 start(n,b.dataset.mode)
})
$$('[data-jump]').forEach(b=>b.onclick=()=>{
 const id=+b.dataset.jump,m=id===track&&!player.hidden?version:(select?.value||'v')
 const pt=sounds[id][m].cue[+b.dataset.index]
 noteLoop()
 if(id===track&&version===m&&!player.hidden&&!audio.error){seekTo=null;audio.currentTime=pt[1];play();timeline();return}
 start(id,m,pt[1],chain)
})
$$('[data-echo]').forEach(b=>b.onclick=()=>{
 const id=+b.dataset.echo,m=select?.value||'v', mark=sounds[id][m].cue[+b.dataset.cueid]
 const pt=b.closest('.echoes'),y=pt.getBoundingClientRect().top
 start(id,m,Math.max(0,mark[1]-.24),false)
 const offset=pt.getBoundingClientRect().top-y
 if(Math.abs(offset)>1)scrollBy({top:offset,left:0,behavior:'instant'})
})
if($('#continuous'))$('#continuous').onclick=()=>{
 const m=$('#seqmode').value
 if(chain&&!player.hidden&&version===m){pauseOrPlay();return}
 start(1,m,0,true)
}
if('mediaSession' in navigator){
 try{navigator.mediaSession.setActionHandler('seekto',({seekTime})=>{
  if(player.hidden||!Number.isFinite(seekTime))return
  if(loop>=0)noteLoop()
  seekTo=null;audio.currentTime=Math.max(0,Math.min(meta().len,seekTime));timeline()
 })}catch{}
 for(const [e,id] of [['previoustrack','prev'],['nexttrack','next']]){try{navigator.mediaSession.setActionHandler(e,()=>{if(!player.hidden)$('#'+id).click()})}catch{}}
}
navState()
deep(true)
addEventListener('load',()=>{deep(true);navState()},{once:true})
})()

