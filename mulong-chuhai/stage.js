'use strict';
(() => {
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const {sounds,txt,gallery}=JSON.parse($('#stageData').textContent)
const header=$('#nav'), menu=$('#menukey'), navlinks=$$('#navlinks a[href^="#"]'), lang=$('.swap')
const small=()=>matchMedia('(max-width:760px)').matches
const symbol=(target,key)=>{const el=target.querySelector('use'); if(el)el.setAttribute('href','#i-'+key)}
const clock=s=>Math.floor(Math.max(0,s)/60)+':'+String(Math.max(0,Math.floor(s%60))).padStart(2,'0')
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
 if(partial==='#music'&&picked>1)partial='#song'+picked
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
function uiPlaying(){
 const on=!audio.paused&&!audio.ended
 symbol(toggle,on?'pause':'play');toggle.setAttribute('aria-label',on?txt.pause:txt.play)
 $$('[data-play]').forEach(b=>{
  const active=on&&+b.dataset.play===track&&(b.dataset.mode===version||!track)
  b.classList.toggle('active',active);symbol(b,active?'pause':'play')
  b.setAttribute('aria-pressed',String(active))
 })
 if($('#continuous')){symbol($('#continuous'),chain&&on?'pause':'play');$('#continuous').setAttribute('aria-pressed',String(chain&&on))}
}
function timeline(){
 const t=isScrubbing?+seek.value:audio.currentTime||0
 let len=meta().len
 if(Number.isFinite(audio.duration)&&audio.duration>0)len=audio.duration
 if(!isScrubbing)seek.value=String(t)
 $('#ct').textContent=clock(t)
 seek.setAttribute('aria-valuetext',Math.floor(t/60)+txt.m+' '+Math.floor(t%60)+txt.s)
 const filled=Math.floor((t/len)*bars.childElementCount)
 for(let k=0;k<bars.childElementCount;k++)bars.children[k].classList.toggle('lit',k<filled)
 if(track===0){
  const active=sounds[0].cue.filter(z=>z[1]<=t+.03).at(-1)
  $('#version').textContent=active?active[0]:''
 }
}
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
function start(id,mode='v',from=0,sequence=false){
 stamp++;track=id;version=mode;chain=sequence;isScrubbing=false
 warning.hidden=true;player.hidden=false;document.body.classList.add('listening')
 const item=sounds[track], m=meta()
 $('#nowname').textContent=track?item.title:txt.reel
 $('#version').textContent=track?txt[version]+' · '+(chain?txt.all:txt.only):sounds[0].cue[0][0]
 diff.disabled=track===0;diff.textContent=version==='v'?txt.switchi:txt.switchv
 diff.setAttribute('aria-label',txt.to+txt[version==='v'?'i':'v'])
 bars.replaceChildren(...m.wave.map(y=>{const el=document.createElement('i');el.style.height=Math.max(4,y*.81)+'%';return el}))
 $('#dt').textContent=clock(m.len+.04);seek.max=m.len;seek.value=from
 seekTo=from;audio.src='music/'+m.file+'.mp3'
 if(from>0){try{audio.currentTime=from}catch{}}
 if(id)choose(id)
 play();timeline();uiPlaying()
}
audio.addEventListener('loadedmetadata',()=>{
 if(Number.isFinite(audio.duration)){seek.max=audio.duration;$('#dt').textContent=clock(audio.duration+.023)}
 if(seekTo!==null&&seekTo>0&&Math.abs(audio.currentTime-seekTo)>.19)audio.currentTime=seekTo
 seekTo=null
})
audio.addEventListener('error',()=>{if(audio.hasAttribute('src'))failed(stamp)})
;['pause','playing','play'].forEach(x=>audio.addEventListener(x,uiPlaying))
audio.ontimeupdate=timeline
audio.onended=()=>{if(chain&&track>0&&track<7){start(track+1,version,0,true)}else{chain=false;uiPlaying();if(track)$('#version').textContent=txt[version]}}
seek.oninput=()=>{isScrubbing=true;timeline()}
seek.onchange=()=>{audio.currentTime=+seek.value;isScrubbing=false;seekTo=null;timeline()}
seek.onblur=()=>{if(isScrubbing)seek.onchange()}
toggle.onclick=pauseOrPlay
$('#prev').onclick=()=>start(track===0?7:track===1?7:track-1,version,0,chain)
$('#next').onclick=()=>start(track===7?1:track+1,version,0,chain)
diff.onclick=()=>{if(track>0)start(track,version==='v'?'i':'v',0,chain)}
$('#hideplayer').onclick=()=>{
 ++stamp;audio.pause();audio.removeAttribute('src');audio.load()
 player.hidden=true;document.body.classList.remove('listening');chain=false;uiPlaying()
}
$$('[data-play]').forEach(b=>b.onclick=()=>{
 const n=Number(b.dataset.play)
 if(!player.hidden&&n===track&&version===b.dataset.mode&&!chain){pauseOrPlay();return}
 start(n,b.dataset.mode)
})
$$('[data-at]').forEach(b=>b.onclick=()=>{
 const id=+b.dataset.at,m=(id===track&&!player.hidden)?version:'v'
 let cu=sounds[id][m].cue
 const pt=id===5?cu.find(k=>k[0].includes('第三')):cu.at(-1)
 start(id,m,Math.max(0,(pt?.[1]||0)-.55))
})
if($('#continuous'))$('#continuous').onclick=()=>{
 const m=$('#seqmode').value
 if(chain&&!player.hidden&&version===m){pauseOrPlay();return}
 start(1,m,0,true)
}
if('mediaSession' in navigator){
 for(const [e,id] of [['previoustrack','prev'],['nexttrack','next']]){try{navigator.mediaSession.setActionHandler(e,()=>{if(!player.hidden)$('#'+id).click()})}catch{}}
}
navState()
deep(true)
addEventListener('load',()=>{deep(true);navState()},{once:true})
})()

