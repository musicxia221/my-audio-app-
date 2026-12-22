'use strict';
(()=>{
 const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q)), M=JSON.parse($('tracks').textContent);
 const small=matchMedia('(max-width:570px)');
 const a=$('sound'), slider=$('seek');
 let variant='A',fromBar=1,requested=null,loading=null,localAudio="";
 const recent=new Map();
 let index=-1,song=null,url='',frame=0,expanded=false,visibleRow=-1,lit=-1,tones=[],rows=[],bars=[],reachedEnd=false,token=0;
 const pad=n=>String(n).padStart(2,'0'), stamp=(time,nearest=false)=>{let z=nearest?Math.round(time):Math.floor(time);return pad(Math.floor(z/60))+':'+pad(z%60)};
 const glyph=(s,n=17)=>'<svg width="'+n+'" height="'+n+'" aria-hidden="true"><use href="#'+s+'"/></svg>';
 const set=(id,txt)=>$(id).textContent=txt;
 const panel=$('origins');
 let cueButtons=[],lastCue=-1;
 function make(tag,cls,txt){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(txt!==undefined)el.textContent=txt;
  return el
 }
 function renderOrigins(){
  const o=song.origin;
  set('material',o.label);
  set('originName','取材出處　'+song.k+'　'+song.title);
  set('originTitle',o.label);
  set('oidea',o.intro);
  lastCue=-1;cueButtons=[];
  $('ocues').replaceChildren(...o.cues.map(c=>{
   const entry=make('div','example'),head=make('div','cuehead');
   const span=c.start===c.stop?String(c.start):c.start+'–'+c.stop;
   const key=make('button','listenat');key.type='button';
   key.innerHTML=glyph('go',12);
   key.append(make('time','',c.at));
   key.title='從第 '+c.start+' 小節播放';
   key.setAttribute('aria-label',key.title+'，'+c.name+'，'+c.at);
   key.onclick=()=>jump(c.t);
   cueButtons.push(key);
   head.append(key,make('h3','',c.name),make('span','measure','第 '+span+' 小節'));
   entry.append(head,make('p','',c.txt));
   return entry
  }));
  $('orefs').replaceChildren(...o.refs.map(r=>{
   const row=make('li'),title=make(r.url?'a':'span','refname',r.url?r.title.slice(0,-2):r.title);
   if(r.url){
    title.href=r.url;title.target='_blank';title.rel='noopener noreferrer';
    const arrow=make('span','refarr','');arrow.setAttribute('aria-hidden','true');const last=make('span','reftail',r.title.slice(-2));last.append(arrow);title.append(last);
   }
   row.append(title,make('div','refnote',r.by+'　'+r.where));
   return row
  }));
  panel.scrollTop=0
 }
 function syncOrigins(t,time){
  if(!panel.open)return;
  if($('otime').textContent!==time)set('otime',time);
  const active=song.origin.cues.findIndex(c=>t>=c.t-.0001 && t<c.end-.0001);
  if(active!==lastCue){
   cueButtons.forEach((el,i)=>el.setAttribute('aria-current',active===i?'time':'false'));
   lastCue=active
  }
 }
 $('origin').onclick=()=>{
  panel.showModal();panel.scrollTop=0;syncOrigins(a.currentTime,$('time').textContent)
 };
 $('oclose').onclick=()=>panel.close();
 $('olisten').onclick=toggle;
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
 });
 const fail=e=>{if(e && e.name==='AbortError')return;set('notice','音樂載入中斷，請重新播放或下載本曲 MP3。');$('notice').hidden=false;set('onotice',$('notice').textContent);$('onotice').hidden=false};
 $('list').innerHTML=M.map((m,k)=>'<button type="button" class="item" data-i="'+k+'" aria-label="播放 '+m.title+'，'+m.mode+'，'+m.clock+'"><span class="num"><span class="idx">'+m.k+'</span><span class="what">'+glyph('go')+'</span></span><span class="name">'+m.title+'</span><span class="key">'+m.mode+'</span><time class="dur">'+m.clock+'</time></button>').join('');
 const songList=all('.item');
 function choose(i,autoplay=false,update=true){
  if(i<0||i>=M.length)return;
  token++;requested=null;cancelAnimationFrame(frame);a.pause();reachedEnd=false;
  index=i;song=M[i];lit=-1;visibleRow=-1;
  $('notice').hidden=true;$('onotice').hidden=true;url=new URL(song.stream,document.baseURI).href;
  $('art').src=song.cover;$('art').alt='《'+song.title+'》封面，一葉小舟與山水';
  set('inst',song.inst+'主奏　鋼琴伴奏');set('title',song.title);set('mode',song.mode+'調式');set('meter',song.meter);set('tempo',song.tempo);
  set('gong','1＝'+song.key+'　主音 '+song.center+'（'+song.tonic+'）');
  $('download').href=url;$('download').download=song.file;$('download').title='下載 '+song.file;
  document.title='九隆渡　'+song.k+'　'+song.title;
  if(update)try{let u=new URL(location.href);u.hash=song.k;history.replaceState({index:i},'',u)}catch{}
  $('prev').disabled=i===0;$('next').disabled=i===M.length-1;
  slider.max=song.seconds;slider.value=0;
  set('length',song.clock);set('time','00:00');
  $('head').innerHTML='主題<span>'+stamp(song.A[0][0],true)+'</span>';
  $('return').innerHTML='再現<span>'+stamp(song.R[0][0],true)+'</span>';
  $('sections').innerHTML=song.stamp.map((o,j)=>'<option value="'+j+'">'+stamp(o.t,true)+'　'+o.name+'</option>').join('');
  renderOrigins();buildScore();buildWave();resetSource();

  signal();draw(0);
  if(autoplay)play();
 }
 function buildScore(mode='A'){
  lit=-1;visibleRow=-1;variant=mode;
  const reprise=mode==='R';fromBar=reprise?song.returnBar:song.startBar;
  set('scorekind',reprise?'再現簡譜':'主題簡譜');
  $('notation').dataset.mode=mode;
  $('notation').innerHTML=reprise?song.scoreR:song.score;
  rows=all('#notation svg').map((node,i)=>{
   const row=document.createElement('button');
   row.type='button';row.className='line';row.title='從第'+(i+1)+'句播放';
   row.setAttribute('aria-label',row.title);node.replaceWith(row);row.appendChild(node);
   if(small.matches){
    const clone=node.cloneNode(true),half=song.bars/8;
    const cut=fromBar-1+i*2*half+half;
    const sub=e=>Number(e.dataset.k)<cut;
    const h=Array.from(node.querySelectorAll('text')).some(el=>Number(el.getAttribute('y'))>90)?110:83;
    for(let el of [node,clone]){el.setAttribute('width','500');el.setAttribute('height',h)}
    node.setAttribute('viewBox','0 7 500 '+h);clone.setAttribute('viewBox','436 7 500 '+h);
    Array.from(node.querySelectorAll('g')).filter(e=>!sub(e)).forEach(e=>e.remove());
    Array.from(clone.querySelectorAll('g')).filter(sub).forEach(e=>e.remove());
    const txt=clone.querySelector('text');txt.setAttribute('x',453);txt.textContent=pad(cut+1);
    row.appendChild(clone);
   }
   row.addEventListener('click',()=>phrase(i));return row;
  });
  tones=all('.tone');
  $('markers').innerHTML=[0,1,2,3].map(i=>'<button type="button" aria-label="聽'+(reprise?'再現':'主題')+'第'+(i+1)+'句" data-p="'+i+'">'+(i+1)+'</button>').join('');
  bars=all('[data-p]');bars.forEach((b,i)=>b.addEventListener('click',()=>phrase(i)));
  reveal(0);
 }
 function reveal(i){
  if(i===visibleRow)return;
  visibleRow=i;rows.forEach((row,j)=>{row.hidden=!expanded&&i!==j});
  bars.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  let z=fromBar+i*song.bars/4;
  set('phrase',(expanded?'點譜聽相應樂句':'第 '+z+'–'+(z+song.bars/4-1)+' 小節　點譜聽這句'));
 }
 function phrase(i){jump(song[variant].find(e=>e[2]===i)[0])}
 $('expand').addEventListener('click',()=>{
  expanded=!expanded;let i=visibleRow;visibleRow=-1;reveal(i);
  $('expand').setAttribute('aria-expanded',String(expanded));set('expand',expanded?'收起四句 −':'展開四句 ＋');
 });
 function buildWave(){
  const cols=song.sound.map(v=>Math.round(2+92*(v/94)**2.65)).map((v,j)=>'M'+(j*4+2)+' '+(50-v/2)+'v'+v).join('');
  let ticks=[song.A,song.R].map(arr=>'<path d="M'+(arr[0][0]/song.seconds*636)+' 1v97" stroke-width="1.4" stroke="#f2c48d" opacity=".88"/>').join('');
  $('wave').innerHTML='<defs><linearGradient id="progress"><stop stop-color="#f7e7be" offset="0%" id="used"/><stop stop-color="#92b4a6" offset="0%" id="waiting"/></linearGradient></defs><path d="'+cols+'" stroke-linecap="round" stroke-width="2.3" fill="none" stroke="url(#progress)"/>'+ticks;
 }
 function signal(){
  if(index<0)return;
  const playing=!!loading||(!a.paused&&!a.ended);
  $('oicon').setAttribute('href',playing?'#stop':'#go');$('olisten').setAttribute('aria-label',(playing?'暫停 ':'播放 ')+song.title);
  $('playicon').setAttribute('href',playing?'#stop':'#go');$('toggle').setAttribute('aria-label',playing?'暫停 '+song.title:'播放 '+song.title);
  songList.forEach((b,k)=>{
   b.setAttribute('aria-current',String(index===k));let active=index===k&&playing;
   b.querySelector('.what use').setAttribute('href',active?'#stop':'#go');
   b.setAttribute('aria-label',(active?'暫停 ':'播放 ')+M[k].title+'，'+M[k].mode+'，'+M[k].clock)
  });
 }
 function draw(t){
  if(!song)return;
  let val=Math.min(1,Math.max(0,t/song.seconds));
  const pct=val*100+'%';
  $('cursor').style.left=pct;$('used').setAttribute('offset',pct);$('waiting').setAttribute('offset',pct);
  slider.value=t;let time=reachedEnd?song.clock:stamp(t);
  set('time',time);slider.setAttribute('aria-valuetext',time+' / '+song.clock);
  syncOrigins(t,time);
  let mark=song.stamp[0];for(let z of song.stamp)if(z.t<=t+.0001)mark=z;
  const c=song.stamp.indexOf(mark);if($('sections').selectedIndex!==c)$('sections').selectedIndex=c;
  set('which',reachedEnd?'本曲播畢':!t&&a.paused?'第 '+song.k+' 曲':mark.kind);
  let mode=t+.0001>=song.R[0][0]?'R':'A';
  if(variant!==mode)buildScore(mode);
  let seq=song[mode];
  let state=seq.findIndex(e=>e[0]<=t+.0001&&e[1]>t+.0001);
  if(state!==lit){
   if(lit!==-1)tones[lit]?.classList.remove('on');
   lit=state;
   if(lit!==-1){tones[lit]?.classList.add('on');reveal(seq[lit][2])}
   else reveal(0);
  }
  if(state===-1&&visibleRow!==0)reveal(0);
 }
 function tick(){draw(a.currentTime);if(!a.paused&&!a.ended)frame=requestAnimationFrame(tick)}
 function setBusy(pct){
  $('toggle').setAttribute('aria-busy',String(!!loading));
  $('olisten').setAttribute('aria-busy',String(!!loading));
  if(loading){
   const message=pct==null?'載入中':('載入 '+pct+'%');
   set('which',message);set('otime',pct==null?'載入中':pct+'%');
  }else{
   draw(requested??a.currentTime);
  }
 }
 function cancelLoad(){
  if(!loading)return;
  const pending=loading;loading=null;pending.abort();
  setBusy(null);signal()
 }
 function resetSource(){
  cancelLoad();
  if(a.hasAttribute('src')){a.removeAttribute('src');a.load()}
  if(localAudio){URL.revokeObjectURL(localAudio);localAudio=''}
 }
 function play(){
  $('notice').hidden=true;$('onotice').hidden=true;$('onotice').hidden=true;reachedEnd=false;
  if(loading)return;
  if(localAudio && !a.error){
   const sid=token;
   const started=a.play();
   if(started)started.catch(err=>{
    if(sid!==token)return;
    if(err.name==='NotAllowedError'){
     const msg='音樂已載入，請再按一下播放。';
     for(const id of ['notice','onotice']){set(id,msg);$(id).hidden=false}
     signal();
    }else fail(err)
   });
   return
  }
  if(a.error)resetSource();
  const sid=token,src=url;
  function startClip(blob){
   if(sid!==token||url!==src)return;
   localAudio=URL.createObjectURL(blob);
   $('download').href=localAudio;
   a.src=localAudio; a.load(); play()
  }
  if(recent.has(src)){
   const blob=recent.get(src);recent.delete(src);recent.set(src,blob);
   startClip(blob);return
  }
  const xhr=new XMLHttpRequest();
  loading=xhr;xhr.open('GET',src);xhr.responseType='blob';xhr.timeout=90000;
  const live=()=>sid===token&&loading===xhr;
  const problem=()=>{if(live()){loading=null;setBusy(null);signal();fail(new Error('audio'))}};
  xhr.onerror=xhr.ontimeout=problem;
  xhr.onprogress=e=>{if(live())setBusy(e.lengthComputable?Math.min(99,Math.floor(e.loaded*100/e.total)):null)};
  xhr.onload=()=>{
   if(!live())return;
   const raw=xhr.response;
   if(xhr.status!==200||!raw||raw.size!==song.audioBytes){problem();return}
   const blob=raw.type==='audio/mpeg'?raw:new Blob([raw],{type:'audio/mpeg'});
   loading=null;setBusy(null);
   recent.set(src,blob);
   if(recent.size>3)recent.delete(recent.keys().next().value);
   startClip(blob);
  };
  signal();setBusy(null);xhr.send()
 }
 function toggle(){
  if(loading){cancelLoad();return}
  if(a.paused||a.ended){if(a.ended||reachedEnd)a.currentTime=0;play()}else a.pause()
 }
 function jump(t){
  if(!song)return;
  reachedEnd=false;
  if(localAudio&&a.readyState>=1&&!a.error){a.currentTime=t;requested=null}
  else{requested=t}
  draw(t);play();
  if(loading)setBusy(null)
 }
 a.addEventListener('loadedmetadata',()=>{
  if(requested!==null && a.currentSrc===localAudio){
   const offset=requested;requested=null;a.currentTime=offset;draw(offset)
  }
 });

 a.addEventListener('play',()=>{reachedEnd=false;signal();cancelAnimationFrame(frame);tick()});
 a.addEventListener('pause',()=>{cancelAnimationFrame(frame);signal();draw(a.currentTime)});
 a.addEventListener('seeked',()=>draw(a.currentTime));
 a.addEventListener('ended',()=>{reachedEnd=true;cancelAnimationFrame(frame);signal();draw(song.seconds)});
 a.addEventListener('error',()=>{if(localAudio&&a.currentSrc===localAudio)fail(a.error)});
 $('toggle').onclick=toggle;$('head').onclick=()=>jump(song.A[0][0]);$('return').onclick=()=>jump(song.R[0][0]);
 $('sections').addEventListener('change',e=>jump(song.stamp[+e.target.value].t));
 small.addEventListener('change',()=>{if(song){buildScore(variant);draw(a.currentTime)}});
 slider.addEventListener('input',()=>{reachedEnd=false;let v=Number(slider.value);a.currentTime=v;draw(v)});
 $('next').onclick=()=>choose(index+1,true);$('prev').onclick=()=>choose(index-1,true);
 function view(){if(matchMedia('(max-width:880px)').matches)window.scrollTo({top:0,behavior:'instant'})}
 songList.forEach((b,i)=>b.onclick=()=>{if(i===index)toggle();else choose(i,true);view()});
 window.addEventListener('hashchange',()=>{let v=Number(location.hash.slice(1))-1;if(Number.isInteger(v)&&v!==index&&M[v])choose(v,false,false)});
 document.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();if(!e.repeat)toggle()}});
 let first=Number(location.hash.slice(1))-1;
 choose(Number.isInteger(first)&&M[first]?first:0,false,false);
})();

