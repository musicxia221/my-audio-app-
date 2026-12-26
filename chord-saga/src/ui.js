(() => {
'use strict'
const G=Saga, J=Journey, C=Concerto, $=q=>document.querySelector(q), root=$('#game'), panel=$('#dialogs')
const SAVE='chordsaga.v1'
const asset=id=>window.SAGA_ART?.[id]||`assets/${id}.webp`
const ico={
 moon:'M21 15A9.5 9.5 0 0 1 9 3a9.5 9.5 0 1 0 12 12ZM16 3v6m-3-3h6',
 pause:'M8 4h2v16H8zM15 4h2v16h-2z',
 grass:'M3 20q2-6-2-12 6 1 8 9Q11 9 8 3q7 3 7 13 2-8 8-9-5 7-4 13ZM6 20l-1-4m6 4 1-7m4 7 2-5',
 talk:'M3 4h18v13h-8l-5 4v-4H3ZM7 10h.5m4.3 0h.5m4.3 0h.5',
 lock:'M5 10h14v11H5ZM8 10V6a4 4 0 0 1 8 0v4M12 14v3',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM16 7l-2.3 6.7L7 16l2.3-6.7ZM10 10l4 4',
 arrow:'M2 12h20m-7-6 7 6-7 6M4 9l3 3-3 3',
 calendar:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M9 15l2 2 4-4',
 turn:'M6 8c-7 2-6 9 6 9s13-7 6-9M9 14l3 3-3 3M12 4v6',
 duet:'M8 17V6l11-3v12M8 9l11-3M8 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 drum:'M3 11C3 6 21 6 21 11s-18 5-18 0Zm0 0v7c0 5 18 5 18 0v-7M4 4l9 6M19 2l-7 9M6 13l3 8 3-6 3 6 3-8',
 wind:'M2 9h12a3.5 3.5 0 1 0-3-5M2 13h17a3 3 0 1 0-2-5M5 17h9a2.5 2.5 0 1 1-2 4',
 lyre:'M12 1 9 4l3 3 3-3-3-3ZM5 6C1 1 1 10 4 13c1 2 3 3 5 4l-2 4h10l-2-4c2-1 4-2 5-4 3-3 3-12-1-7M5 6c-1 7 3 10 7 10s8-3 7-10M5 7h14M9 7v8m3-8v9m3-9v8M5 23h14',
 map:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
 book:'M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
 volume:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
 gear:'M9 4l1-2h4l1 2 2 1 3-.2 2 3.5-1.6 2v3.4l1.6 2-2 3.5-3-.2-2 1-1 2h-4l-1-2-2-1-3 .2-2-3.5 1.6-2v-3.4L2 8.3l2-3.5L7 5ZM16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM12 8l3 4-3 4-3-4Z',
 heart:'M12 21C9 18 1 13 2 7a5.4 5.4 0 0 1 10-1 5.4 5.4 0 0 1 10 1c1 6-7 11-10 14Z',
 shield:'M12 2 3 5v6q0 6 9 11 9-5 9-11V5ZM12 5v13',
 hit:'M3 3l5 1 12 15-1 1L4 8ZM21 3l-5 1-3.5 4M10 13l-6 7m-1-4 5 5m8 0 5-5M14 12l6-4 1-5',
 next:'m8 5 7 7-7 7',close:'m5 5 14 14M19 5 5 19',
 note:'M9 16V5l11-3v13M9 8l11-3M9 16a3.5 3 0 1 0-7 2 3.5 3 0 1 0 7-2Zm11-2a3.5 3 0 1 0-7 2 3.5 3 0 1 0 7-2Z',
 play:'M6 3 21 12 6 21Z', swap:'M3 10a9 9 0 0 1 16-4l2 3M21 3v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6',
 cards:'M9 3h12v16H9ZM6 6l-4 1 3 15 12-1M15 7l3 4-3 4-3-4Z',
 star:'M12 1q0 11 11 11-11 0-11 11 0-11-11-11Q12 12 12 1Z',
 mask:'M2 4q10 5 20 0v6c0 6-5 10-10 12-5-2-10-6-10-12ZM5 10l5 2-3 1Zm14 0-5 2 3 1ZM10 17q2-2 4 0',
 fire:'M11 2q8 5 5 11 4-1 3-6 7 13-7 15Q0 21 5 10l3 3q5-6 3-11Z',
 shop:'M3 10v11h18V10M2 10l2-7h16l2 7q-3 5-7 0-3 5-6 0-4 5-7 0ZM9 21v-6h6v6',
 crown:'m2 6 6 5 4-8 4 8 6-5-3 12H5ZM5 21h14',
 eye:'M1 12Q12-3 23 12 12 27 1 12ZM16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
 bolt:'M14 2 4 14h7l-1 8 10-13h-7Z',undo:'m9 5-6 6 6 6M3 11h11c5 0 7 3 7 8',
 check:'M3 12l6 6L21 5'
}
function icon(k){return `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic ${k}"><path d="${ico[k]}"/></svg>`}
const button=(action,iconName,label)=>`<button class="iconbtn" data-do="${action}" aria-label="${label}" title="${label}">${icon(iconName)}</button>`
const deco=`<span class="deco"><i></i></span>`
const read=()=>{try{return JSON.parse(localStorage.getItem(SAVE))}catch{return null}}
let file=read(),loadWarning=false
try{
 if(file?.s)G.restore(file.s)
}catch{file=null;loadWarning=true}
let profile={xp:0,sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,runs:0,best:0,looks:[],...file?.profile}
profile.album=Folio.album(profile.album)
function defaultLook(index){
 const l=profile.looks?.[index]
 return Array.isArray(l)&&Number.isInteger(l[0])&&J.outfits[l[0]]&&Number.isInteger(l[1])&&J.dyes[l[1]]?l.slice():[0,G.roles[index].dye]
}
let s=file?.s||G.concert(Date.now(),0,profile.xp,true)
let maestro=s.maestro??0,avatarPinned=false,studio=[],journalPage=0,playing=false
let modelBackup=null,recording=null
const book=()=>recording||s
const freshMix={volume:.68,sfx:.78,keys:.9,ambient:.54}
const mixKeys=Object.keys(freshMix)
const live=()=>G.modern(s)
let hasGame=!!file?.s,home=!hasGame||!s.field||(!live()&&!profile.concertSeen),face=s.face,look=s.look?.slice()||defaultLook(face),dir='down'
let fieldView=null,arrivalID='',popup='',pickIndex=-1,locked=false,toastTimer,drag,guideTab=0,returnTo='',hard=!!s.hard
const canResume=()=>hasGame&&!['won','lost'].includes(s.phase)&&(!!s.field||s.started||s.wins>0||s.b.selected.length>0)
function rememberLook(){
 if(!Array.isArray(profile.looks))profile.looks=[]
 profile.looks[face]=look.slice()
}
// A dated challenge is portable. A share link only opens a preview and cannot replace a save.
const playUrl='https://musicxia221.github.io/my-audio-app-/chord-saga/'
const today=()=>Number(new Date(Date.now()+8*3600000).toISOString().slice(0,10).replaceAll('-',''))
function challengeFromUrl(){
 const m=/^#daily=(20\d{6})$/.exec(location.hash)
 if(!m)return 0
 const date=m[1].replace(/(\d{4})(\d{2})(\d{2})/,'$1-$2-$3')
 return Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date)?Number(m[1]):0
}
const dateLabel=d=>String(d).replace(/(\d{4})(\d{2})(\d{2})/,'$1 年 $2 月 $3 日')
let challengeDay=challengeFromUrl()||today()
function challengePanel(){
 const best=profile.concertBest?.[challengeDay]
 const current=live()&&s.daily===challengeDay
 const foot=(challengeDay===today()?'':action('today','回到今日'))+action('daily-link','複製挑戰連結')+action('daily-start',current?'重試這一局':'開始挑戰','gold')
 return box('DAILY　·　'+dateLabel(challengeDay),'每日挑戰',
   `<p>這一局大家都選用「${C.masters[challengeDay%5].name}」，從同一份牌組與地圖出發。比一比誰能用更少回合找回四張樂譜。</p>
   <div class="rules">${row('公平開局','原奏難度，停用樂感加成。選牌、換牌與沿途選擇會改變後續牌序。')}
   ${row('本機最佳',best?best+' 回合通關':'還沒有通關紀錄，可以隨時重試。')}
   ${row('每日換局','台北時間午夜更新。分享連結後，朋友可以重玩這一天的挑戰。')}</div>
   ${canResume()?'<p>開始挑戰會取代目前的旅程，已累積的樂感會保留。</p>':''}`,foot)
}
async function copyLink(daily=false){
 const link=playUrl+(daily?'#daily='+challengeDay:'')
 try{
   await navigator.clipboard.writeText(link)
   toast(daily?'已複製挑戰連結，可以傳給朋友了':'已複製試玩網址')
 }catch{
   window.prompt('複製下方連結給朋友',link)
 }
}
function rememberDaily(){
 if(!s.daily||s.phase!=='won')return
 const key=live()?'concertBest':'dailyBest'
 const history=profile[key]||{}
 history[s.daily]=Math.min(history[s.daily]||Infinity,s.totalTurns)
 profile[key]=Object.fromEntries(Object.entries(history).slice(-60))
}
function clearChallengeHash(){
 if(!challengeFromUrl())return
 try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
}
if(challengeFromUrl()&&s.daily!==challengeDay)popup='daily'
window.addEventListener('hashchange',()=>{
 const day=challengeFromUrl()
 if(day&&!locked&&!fieldView?.busy){challengeDay=day;show('daily')}
})


function save(){
  if(loadWarning&&!hasGame)return
  try{localStorage.setItem(SAVE,JSON.stringify({profile,s:hasGame?s:null}))}
  catch{if(!window.storageWarned){toast('目前無法儲存進度，請保留這個分頁');window.storageWarned=true}}
}
function toast(msg){
  const e=$('#popup')
  e.textContent=msg;e.className='show'
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.className='',2200)
}
function chapter() {return `${s.daily?'挑戰 · ':s.hard?'狂想 · ':''}第${G.numerals[s.act]}樂章`}
function header(){
 const steps=(s.field?Array(J.required(s)+1).fill(0):s.route).map((_,i)=>`<i class="${i===(s.field?J.progress(s):s.step)?'here':i<(s.field?J.progress(s):s.step)?'past':''}"></i>`).join('')
 return `<header>
   <button class="brand" data-do="help" aria-label="和弦戰紀 · 遊戲指南">${icon('lyre')}<span>和弦戰紀<small>CHORD SAGA</small></span></button>
   <button class="location" data-do="map" aria-label="樂章地圖" title="查看樂章地圖"><span>${chapter()}<em>·</em>${G.movements[s.act]}</span><span class="pathdots">${steps}</span></button>
   <nav><button class="money" data-do="info" aria-label="金幣與收藏">${icon('coin')}${s.coins}</button><span class="vline"></span>
    ${live()&&s.score.length?button('journal','note','旅程樂譜'):''}${button('map','map','樂章地圖')}${button('help','book','遊戲指南')}${button('audio',profile.sound?'volume':'mute',profile.sound?'關閉聲音':'開啟聲音')}${button('settings','gear','設定')}</nav>
 </header>`
}
const pic=(id,css='')=>`<img class="${css}" src="${asset(id)}" alt="" draggable="false">`
const health=(hp,max)=>`<div class="meter"><i style="width:${100*hp/max}%"></i></div>`
const label=c=>G.ranks[c.r]+G.suits[c.s]
function stage(){
 const b=s.b,enemy=s.phase==='reaction',foe=enemy?b.pending.foe:G.intent(s),m=C.who(s)
 const exposes=m&&(b.type==='boss'||b.guardian)
 const identity=m?`<strong>${pic(m.id,'medallion')}${m.name}</strong><small>${m.style} ${icon('next')}</small>`:`<strong>${s.field?G.roles[s.face].name:'尋音者'}</strong><small>${icon('mask')}${s.field?G.roles[s.face].title:G.faces[s.face][0]}${icon('next')}</small>`
 return `<section class="scene ${enemy?'responding':''}">
  ${pic('act'+s.act,'backdrop')}
  <div class="actor bard">${pic(s.field?G.roles[s.face].art:'hero')}</div>
  <div class="actor foe ${b.sprite}">${pic(b.sprite)}</div>
  <div class="embers">${Array.from({length:23},(_,i)=>`<i style="left:${(i*37)%100}%;bottom:${i*21%56}%;animation-delay:-${i*.37}s;animation-duration:${4+i%6}s"></i>`).join('')}</div>
  <div class="shadow"></div>
  <div class="hud player">
    <button class="character" data-do="info">${identity}</button>
    <div class="life">${icon('heart')}${health(s.hp,s.max)}<b>${s.hp} <em>/ ${s.max}</em></b></div>
  </div>
  <div class="turn"><small>第 ${b.turn} 回合</small><span>${deco} ${enemy?'敵方回合':'你的回合'} ${deco}</span></div>
  ${exposes?`<button class="weak-point ${foe.raging?'rage':''}" data-do="help">${foe.raging?'狂暴 · ':b.guardian?'守關獸 · ':''}弱點 ${C.weakLabels[s.act]} <i>+${b.guardian?'6':'10'} 攻</i></button>`:''}
  <div class="hud monster">
    <div class="character"><strong>${b.name}</strong><small class="threat ${foe.heavy?'heavy':''}">${icon(foe.heal?'heart':'hit')}${foe.label} <b>${foe.heal||foe.power}</b></small></div>
    <div class="life">${icon('bolt')}${health(b.hp,b.max)}<b>${b.hp} <em>/ ${b.max}</em></b></div>
  </div>
  <div id="fx"></div>
  <div id="flourish" aria-live="polite"></div>
 </section>`
}
const red=c=>c.s%2===0?'red':'black'
function art(c){return c.r===1 && c.s===1?3:G.catalog[c.r][2]}
function cardInfo(c) {
 const spec=G.catalog[c.r],v=G.stats(s,c)
 const rule=live()&&c.r===8?spec[6].replace('3 點','2 點'):spec[6]
 const marked=live()&&c.accent?' · '+C.who(s).special+'，'+C.who(s).rule:''
 return `<b>${G.name(c)}　${spec[1]}</b><br>攻擊 ${v.hit}　護盾 ${v.block}${c.s===2?'　共鳴 +4':''}<br>${rule}${marked}${c.trill?' · 顫音雙奏':''}${c.level?' · 強化 +'+c.level:''}`
}
function faceCard(c,i,len){
 const spec=G.catalog[c.r],chosen=s.b.selected.includes(c.id)
 const v=G.stats(s,c),offset=i-(len-1)/2
 const line=[v.hit?icon('hit')+v.hit:'',v.block?icon('shield')+v.block:'',c.s===2?icon('star')+'4':''].filter(Boolean).join(' ')
 return `<button data-do="card" data-id="${c.id}" aria-label="${G.name(c)}，攻擊 ${v.hit} 護盾 ${v.block}" aria-pressed="${chosen}" class="card ${red(c)} ${c.accent&&live()?'accent-card':''} ${chosen?'chosen':''}" style="--angle:${offset*2.1}deg;--drop:${offset*offset*.18}em;--z:${i+1}">
   <span class="paper">
     <span class="pip">${G.ranks[c.r]}<small>${G.suits[c.s]}︎</small></span>
     <span class="beatcost">${spec[1]}</span>
     ${pic('music'+art(c),'illustration')}
     <span class="cardtitle">${live()&&c.accent?'✦ '+C.who(s).special:spec[0]}</span>
     <span class="cardstats">${line}</span>
     ${c.trill||c.level?`<span class="enchanted">${c.trill?'tr ':''}${c.level?'+'+c.level:''}</span>`:''}
   </span>${chosen?`<span class="order">${live()?s.b.selected.indexOf(c.id)+1:icon('check')}</span>`:''}
 </button>`
}
function pile(id,title){
 return `<button class="pile ${id}" data-do="${id}"><span class="back"><i>${icon('lyre')}</i></span><span>${title} <b>${s.b[id].length}</b></span></button>`
}
function hint(p){
 if(live()){
   const b=s.b
   if(!p.valid){
     const tip=p.foe.heavy?'5 或 Q ＋ 6 或 K 可打斷':b.finale?C.who(s).finale:'選 1–4 張'
     return `<b>${C.meter(s)}</b><span>${tip}</span>`
   }
   const result=p.hit>=b.hp?'擊破':p.interrupt?'打斷':p.crack?'破綻':p.heal?'回復 '+p.heal:''
   const desc=[p.hand!=='散牌'?p.hand:'',p.cadence].filter(Boolean).join(' · ')
   return `<b>${p.title||desc||C.meter(s)}</b>${p.title&&desc?`<span class="progression">${desc}</span>`:''}
   <span aria-label="攻擊 ${p.hit}">${icon('hit')}${p.hit}</span><span aria-label="護盾 ${p.block}">${icon('shield')}${p.block}</span>
   ${result?`<b class="finish">${result}</b>`:p.foe.power&&p.damage>4?`<span class="forecast">防守後 −${p.damage-4}</span>`:''}`
 }
 if(!p.valid) {
  const foe=p.foe
  const msg=foe.heavy?'可用 5 ＋ 6 打斷重擊':s.field?['試試同點數，觸發重奏','四張加 7 攻、3 盾','花色越多，護盾越高'][s.face]:s.b.turn===1&&!s.wins?'對子、順子或同花可加攻':'組出牌型或和弦可連奏'
  return `<span>選 1–4 張牌</span><span class="tipsep">·</span><b>${msg}</b>`
 }
 const trigger=s.field&&(s.face===0?new Set(s.b.selected.map(id=>G.card(s,id).r)).size<s.b.selected.length:s.face===1?s.b.selected.length===4:s.b.selected.length>=1)
 return `${trigger?'<span class="signature">'+G.roles[s.face].style+'</span>':''}<b>${p.hand!=='散牌'||!p.cadence?p.hand:''}${p.cadence?(' '+p.cadence):''}</b>
 <span>${icon('hit')}攻擊 ${p.hit}</span><span>${icon('shield')}護盾 ${p.block}</span>
 ${p.hit>=s.b.hp?'<b class="finish">可擊破</b>':p.interrupt?'<b class="finish">打斷重擊</b>':p.heal?'回復 '+p.heal:''}`
}
function responseTable(){
 const b=s.b,p=b.pending,f=p.foe
 const opts=G.responses(s)
 const info=p.interrupt?'已打斷重擊':f.heal?'準備回復 '+f.heal+' 點生命':`來襲 ${f.power}　·　已有護盾 ${p.block}`
 return `<div class="reactionarea">
  <div class="interlude">${deco}<span>${p.hand}${p.cadence?' · '+p.cadence:''}　造成 ${p.hit} 傷害</span>${deco}</div>
  <div class="reactiontitle">${f.name}<small>${info}</small></div>
  <div class="decisions">${opts.map((r,i)=>`<button class="decision ${r.id}" data-do="respond" data-rid="${r.id}">
     <span class="seal">${icon(({guard:'shield',counter:'hit',pursue:'bolt',recover:'heart'})[r.id])}</span>
     <span><strong>${r.title}</strong><small>${r.desc}</small></span>
     <kbd>${i+1}</kbd></button>`).join('')}</div>
  <div class="defensetip">${p.interrupt?'重擊已被打斷，你有機會追擊或回復生命。':f.heal?'追擊可阻止敵方回復，調息則讓雙方休整。':s.maestro===1?'防守會蓄勢，完全格擋可蓄 2 層。下次打出黑桃時釋放。':'防守額外抵擋 '+(live()?4:6)+' 點傷害。反擊會在承受攻擊後還手。'}</div>
 </div>`
}
function concertRow(b,p){
 const m=C.who(s),ready=b.res>=C.cost
 const tones=b.selected.map(id=>Folio.label(s.act,G.card(s,id).r))
 const slots=Array.from({length:4},(_,i)=>`<span class="${tones[i]?'filled':''}">${tones[i]||'·'}</span>`).join('')
 return `<div class="playrow live-row">
  <button data-do="finale" class="finale ${ready?'charged':''}" aria-pressed="${b.finale}" title="${m.finale} · ${m.effect}">
   ${icon('star')}<span>${b.finale?'已蓄終奏':ready?'發動終奏':'共鳴'}<b>${b.res}${ready?'':' / 40'}</b></span>${health(Math.min(b.res,C.cost),C.cost)}
  </button>
  <div id="hint" aria-live="polite">${hint(p)}</div>
  <button class="bars4" data-do="${b.selected.length?'audition-hand':'help'}" aria-label="${b.selected.length?'試聽和弦':'牌型與連奏規則'}">
    ${b.combo?`<small>${b.combo} 連奏</small>`:''}${slots}
  </button></div>`
}
function table(){
 const b=s.b,p=G.preview(s)
 const rim=`<div class="rim">${deco}</div>`
 if(s.phase==='reaction')return rim+responseTable()
 return rim+(live()?concertRow(b,p):`<div class="playrow">
   <button class="res" data-do="info" title="查看共鳴和遺物">${icon('star')} 共鳴 <b>${b.res}</b>${health(b.res,100)}</button>
   <div id="hint" aria-live="polite">${hint(p)}</div>
   <button class="combo" data-do="help" aria-label="查看連奏規則">${b.combo?`<b>${b.combo} 連奏</b>　`:''}${[0,1,2,3].map(i=>`<i class="${i<b.selected.length?'lit':''}"></i>`).join('')}</button>
 </div>`)+`
 <div class="handarea">
  ${pile('draw','抽牌堆')}
  <div class="hand">${b.hand.map((id,i)=>faceCard(G.card(s,id),i,b.hand.length)).join('')}</div>
  ${pile('discard','棄牌堆')}
 </div>
 <div class="act">
  <button class="exchange" data-do="swap" title="${live()?(s.hard?'每場可換一次，每次至多四張':'每場可換兩次，每次至多四張'):'每回合可換一次'}" ${b.swap?'':'disabled'}>${icon('swap')}換牌 <small>${b.swap} 次</small></button>
  <button class="perform" data-do="play">${icon('play')}演奏<span>${b.selected.length} / 4</span></button>
  ${live()&&p.valid?`<button class="recommend" data-do="audition-hand" title="試聽這手牌，不消耗回合（P）">${icon('note')}試聽</button>`:
  `<button class="recommend" data-do="suggest" title="${live()?'每場限一次，建議這回合的選牌':'推薦選牌'}" ${live()&&!b.inspiration?'disabled':''}>${icon('note')}${live()?'靈感 '+b.inspiration:'推薦選牌'}</button>`}
  ${b.selected.length?button('clear','undo','清空選牌'):''}
 </div>`
}
function musicScene(){
 const phase=home||popup==='daily'?'choose':popup==='map'||s.phase==='field'?'map':s.phase
 const foresight=s.phase==='reaction'?s.b.pending.foe:G.intent(s)
 Music.scene({phase,traveller:home||!!s.field,act:home?0:s.act,type:s.b.type,sprite:s.b.sprite,turn:s.b.turn,
   danger:s.hp<=s.max*.28||foresight.heavy,guardian:!!s.b.guardian,raging:!!foresight.raging,
   maestro:home?maestro:s.maestro,face:home?face:s.face,fast:profile.fast||!profile.motion,
   ...Object.fromEntries(mixKeys.map(k=>[k,profile[k]??freshMix[k]]))})
}
function arrived(id){
 if(s.phase!=='field')return
 const p=J.point(s,id)
 if(!p||!J.active(s,p))return
 if(p.type==='boss'&&J.progress(s)<J.required(s)){
   fieldView.alert('山門未開 · 還要擊敗 '+(J.required(s)-J.progress(s))+' 隻噪音獸')
   return
 }
 if(['boss','elite'].includes(p.type)){arrivalID=id;show('foe');return}
 if(G.interact(s,id)){studio=[];Music.fx('coin');render()}
}
function drawHome(){
 root.className='choosing'
 Lobby.mount({face,maestro,dir,look,hard,asset,icon,button,root,sound:profile.sound,canResume:canResume(),xp:profile.xp})
}
function render(full=true){
 document.body.classList.toggle('reduced',!profile.motion)
 if(full){
   BattleFX.clear()
   fieldView?.destroy();fieldView=null
   root.className=''
 }
 if(home)drawHome()
 else if(s.field&&['field','rest','event','shop','tune'].includes(s.phase)){
   if(full){
     root.className='on-road'
     fieldView=FieldView.mount({s,root,profile,asset,icon,button,save,onArrival:arrived,
       onEncounter(){if(s.phase==='battle')render()},unlockAudio:audio,toast})
   }
 }else{
   if(full){
     root.className=live()?'concert':''
     if(live())root.style.setProperty('--gem',C.who(s).color)
     root.innerHTML=header()+stage()+'<section class="table"></section>'
   }
   $('.table').innerHTML=table()
 }
 $('#tooltip').className=''
 drawPanel()
 if(!home&&full&&s.phase==='reaction')BattleFX.warn({heavy:s.b.pending.foe.heavy,kind:G.responses(s)[0]?.kind,reduced:!profile.motion})
 save()
}
function beginRun(daily=false){
 rememberLook()
 const id=daily?challengeDay%5:maestro
 const avatar=daily?C.masters[id].avatar:face
 const guide=!daily&&!profile.runs&&!profile.xp
 s=G.concert(daily?challengeDay:Date.now(),id,daily?0:profile.xp,guide,daily?false:hard,daily?defaultLook(avatar):look,avatar)
 maestro=id;studio=[]
 if(daily)s.daily=challengeDay
 profile.lastFace=avatar;profile.concertSeen=true
 hasGame=true;home=false;loadWarning=false;face=avatar;look=s.look.slice()
 popup=returnTo='';clearChallengeHash();render();audio();Music.chord(1)
 if(daily)fieldView.alert('每日挑戰 · '+C.masters[id].name)
}
function changeModel(act,i){
 if(act==='outfit')look[0]=i
 else if(act==='dye')look[1]=i
 else dir=({down:'right',right:'up',up:'left',left:'down'})[dir]
 Music.fx('step')
 if(home&&!popup){rememberLook();render()}
 else drawPanel()
}
function opponent(){
 const elite=arrivalID==='elite'
 const id=elite?'conductor':G.bosses[s.act][0]
 const name=elite?'無聲指揮家':G.bosses[s.act][1]
 const supply=elite?'':[['rest','fire','先去營火'],['shop','shop','前往樂器行']].filter(([type])=>J.active(s,J.point(s,type))&&
   (type!=='shop'||!s.field.shelf||s.field.shelf.some(o=>!o.sold&&o.price<=s.coins))).map(([type,symbol,label])=>
   `<button data-do="walk" data-spot="${type}">${icon(symbol)}${label}${icon('next')}</button>`).join('')
 return box(elite?'精英遭遇':'第'+G.numerals[s.act]+'樂章　·　領主',name,
 `<div class="opponentpic">${pic('act'+s.act,'foeplace')}${pic(id,'foebust')}</div>
 <p>${elite?'精英率先重擊，可獲強化牌與更多金幣，計入開門進度。':live()?'弱點為「'+C.weakLabels[s.act]+'」。命中弱點 +10 攻、+4 盾。領主半血後每次攻擊的基礎傷害 +4。':'擊敗領主，奪回第'+G.numerals[s.act]+'張樂譜碎片。出發前還可以回頭整備。'}</p><p class="balance">生命　${s.hp} / ${s.max}　　牌組　${s.deck.length} 張</p>${supply?`<div class="before-fight">${supply}</div>`:''}`,
 action('close','稍後再來')+action('engage','迎戰','gold'))
}
const iconMap={fight:'hit',event:'star',rest:'fire',elite:'bolt',boss:'crown',shop:'shop'}
const nodeTitles={fight:'遭遇戰',event:'變奏',rest:'休止符',elite:'精英戰',boss:'領主',shop:'樂器行'}
function action(a,t,cl='basic',rest=''){return `<button data-do="${a}" class="${cl}" ${rest}>${t}</button>`}
const row=(title,txt)=>`<div class="rule"><b>${title}</b><span>${txt}</span></div>`
const sheets=Sheets({G,C,J,icon,box,row,action,pic})
function box(top,title,body,foot='',kind=''){
 return `<section role="dialog" aria-modal="true" aria-label="${title}" class="box ${kind}">${popup?button('close','close','返回'):''}<div class="kicker">${deco}${top}${deco}</div><h2>${title}</h2>${body}${foot?`<div class="foot">${foot}</div>`:''}</section>`
}
function scoreMap(){
 if(s.field){
   const go=s.phase==='field'
   return box(chapter()+'　·　'+G.keys[s.act]+' 大調',G.movements[s.act],FieldView.atlas(s,asset,icon,go),
    action('close',go?'返回探索':'返回','gold'),'wide atlas-panel')
 }
 const active=s.phase==='map'&&!popup
 return box(`${chapter()}　·　${G.keys[s.act]} 大調`,G.movements[s.act],`
 <div class="pathnames">${G.movements.map((n,i)=>`<span class="${i===s.act?'now':''}">${i<s.act?'✓ ':''}${n}</span>`).join('')}</div>
 <div class="score">
  <span class="clef">𝄞</span>
  ${s.route.map((options,k)=>`<div class="column">${options.map((type,j)=>{
    const visited=s.history.some(([a,x,t])=>a===s.act && x===k && type===t)
    const available=active&&s.step===k
    return `<button data-do="go" data-type="${type}" class="node ${available?'available':''} ${visited?'done':''} ${k===s.step?'present':''}" ${available?'':'disabled'}><i>${icon(visited && k<s.step?'check':iconMap[type])}</i><span>${nodeTitles[type]}</span></button>`
   }).join('')}</div>`).join('')}
 </div>
 <p>${active?(['選擇亮起的音符，踏入樂章。','可選擇一處據點，之後會合於下一小節。','精英戰較難，能取得更多金幣和強化牌。','整備牌組，準備迎戰樂章領主。','擊敗「'+G.bosses[s.act][1]+'」，奪回樂譜碎片。'][s.step]):'目前在第 '+(s.step+1)+' 小節。結束此處的行動後可以繼續前進。'}</p>`,
 active?action('deck',icon('cards')+' 牌組 '+s.deck.length)+action('info',icon('heart')+' '+s.hp+' / '+s.max)+action('settings',icon('gear')+' 設定'):action('close','返回戰鬥','gold'),'wide')
}
function details(){
 if(live())return sheets.details(s)
 if(s.field){
   const role=G.roles[s.face]
   return box('尋音者　·　'+role.title,role.name,
   `<p>生命 ${s.hp} / ${s.max}　·　金幣 ${s.coins}　·　樂譜碎片 ${s.fragments} / 4</p>
   <div class="rules">${row('基礎數值','每次演奏，攻擊 +'+role.power+'，護盾 +'+role.armor+'。')}
    ${row(role.style,role.skill+role.bonus)}${s.relics.map(k=>row(...G.relics[k])).join('')}
    ${row('山野合鳴','本章 '+J.noteCount(s)+' / 3 個音符。集滿後，每戰第一回合護盾 +8。')}
    ${row('共鳴 '+s.b.res,'每 20 共鳴多得 4 金幣，達 50 時獎勵牌附帶強化。')}
    ${s.b.log?row('上一樂句',s.b.log):''}</div>`,
    action('deck','我的牌組')+action('wardrobe','行旅造型')+action('xp','樂感成長'))
 }
 const f=G.faces[s.face]
 return box('SEEKER　·　尋音者',f[0],`<p>生命 ${s.hp} / ${s.max}　·　金幣 ${s.coins}　·　樂譜碎片 ${s.fragments} / 4</p>
  <div class="rules">${row(f[1],f[2])}${row(f[3],f[4])}${s.relics.map(k=>row(...G.relics[k])).join('')}
  ${row('共鳴 '+s.b.res+' / 100','終止式 +15，組成牌型 +10，方塊每張 +4。每 20 共鳴多獲 4 金幣，達 50 時獎勵牌附帶強化。')}
  ${s.b.log?row('上一樂句',s.b.log):''}</div>`,action('deck',icon('cards')+' 我的牌組')+action('xp','樂感成長')+(!s.started&&!s.daily?action('choose','更換面具','gold'):''))
}
function guide(){
 if(home||live())return sheets.guide(guideTab)
 const fieldMode=home||s.field
 const gs=['戰鬥','撲克牌型','和弦牌','操作',...(fieldMode?['探索']:[])]
 const pages=[
 row('四拍樂句','六張手牌中任選 1–4 張，點「演奏」。不必排順序，遊戲會自動判定牌型與和弦。按「推薦選牌」可以快速挑牌，再自行調整。')+
 row('完全終止','5 或 Q 配上 A 或 8，追加 15 點傷害和 10 點護盾。')+
 row('半終止','打出 5 或 Q 而未搭配其他終止式，獲得 8 點護盾。')+
 row('阻礙進行','5 或 Q 配上 6 或 K，追加 8 點傷害。遇到重擊優先打斷，還能追擊或調息。')+
 row('敵方回合','防守再擋 6 點並加共鳴。反擊會先承受剩餘傷害，再還手。敵人修復或被打斷時，改選追擊或調息。')+
 row('連奏','連續打出牌型或和弦，第 2、3、4 次起追加 4、8、12 點傷害。純散牌會中斷連奏。')+
 row('重啟旅程','擊敗四位領主即可通關。失敗會失去本局牌組，樂感可永久解鎖新能力。'),
 row('疊加計算','點數和花色決定牌型，和弦自動搭配。一次可同時獲得兩種獎勵。')+
 row('相同點數','對子 +8，兩對 +18，三條 +24，四條 +48 傷害。')+
 row('四張連號','順子 +22，順序不限。A 可接 2 或 K，例如 A234、JQKA。')+
 row('四張同花','同花 +26，同花順 +56 傷害。只計最高牌型。')+
 row('花色效果','♠ 黑桃傷害 +2，♥ 紅心護盾 +2，♦ 方塊共鳴 +4，♣ 梅花傷害與護盾各 +1。已計入牌面。')+
 row('試奏','選 3、4、5、6 可同時組成順子與阻礙進行。角色和花色也會影響數值。'),
 G.catalog.slice(1).map(([title,degree,,hit,def,beats,info],i)=>row(G.ranks[i+1]+' · '+degree+' '+title,'基礎攻擊 '+hit+'、護盾 '+def+'。'+info+'。')).join(''),
 row('編排','點擊手牌選取，或向上滑動手牌。再點一次或往下滑可撤回。')+
 row('換牌','先選 1 至 4 張，再按換牌。每回合可免費換一次，不會結束回合。')+
 row('鍵盤','1–6 選牌，S 推薦，空白鍵演奏，R 換牌，Esc 清空或返回。敵方回合用 1、2 應對。')+
 row('看牌','滑鼠停在卡上可看詳情。手機長按看牌。點擊兩側牌堆可查看牌張。')+
 row('存檔','每次行動後自動保存在此瀏覽器。可在設定中匯出存檔，再於其他裝置載入。'),
 row('移動','方向鍵或 WASD 行走。也可以點擊地面、按住手機方向鍵，或點地圖上的目的地。按任一方向可中斷帶路。')+
 row('鳴音草','在有草葉標記的草叢中連走 2 至 4 步就會遇敵。小路安全。每章擊敗兩隻敵人後，草叢就會平靜，山門也會開啟。')+
 row('精英','挑戰無聲指揮家可獲得強化牌。這場戰鬥也算在開門所需的兩場勝利內。')+
 row('沿途整備','按 E 或點地標互動。每章可以在營火休養一次、拜訪一位旅人，樂器行可重訪。')+
 row('拾取音符','每枚可獲 8 金幣。集齊本章三枚音符，之後每場第一回合多 8 護盾。')+
 row('地圖','按 M 查看地圖。點「帶路」可走到最近的鳴音草，打完兩場就會帶你到山門。')+
 row('裝扮','點擊左上角角色，再點「行旅造型」更換服裝和衣色。造型不影響數值。')
 ]
 return box('CHORD SAGA　·　樂律手冊','遊戲指南',`<div class="tabs">${gs.map((t,i)=>action('tab',t,i===guideTab?'active':'',`data-index="${i}"`)).join('')}</div><div class="rules">${pages[guideTab]}</div>`,action('close','返回','gold'))
}
function cardList(){
 const target=popup==='target'?s.choices[pickIndex]:null
 const all=target||popup==='deck'
 const cards=all?s.deck:s.b[popup].map(id=>G.card(s,id))
 const heading=target?offerText(target)[0]:({draw:'抽牌堆',discard:'棄牌堆',deck:'我的牌組'})[popup]
 return box(`${cards.length} 張牌　·　${target?'選擇目標':'依點數排列'}`,heading,`<div class="collection">${cards.slice().sort((a,b)=>a.r-b.r||a.s-b.s).map(c=>`<button class="listcard" data-do="target" data-id="${c.id}" ${target&&G.eligible(s,target.type,c)?'':'disabled'}>${pic('music'+art(c))}<span>${cardInfo(c)}</span></button>`).join('')||'<p>此處目前沒有牌。</p>'}</div>`,action('close','返回','basic'),'wide')
}
function offerText(o){
 if(o.type==='relic') return G.relicInfo(s,o.key)
 if(o.type==='card')return [(o.card.accent?'✦ ':'')+G.name(o.card)+(o.card.level?' +'+o.card.level:''),cardInfo(o.card).split('<br>').slice(1).join('<br>'),art(o.card)]
 return ({
   life:['生命之歌','生命上限與目前生命各增加 8 點。',0],
   heal:['休養','回復 '+o.value+' 點生命。',0],
   upgrade:['調音',live()?'本局傷害或護盾 +3，每張至多兩次。':'選一張牌，永久提高本局傷害或護盾 3 點。',1],
   remove:['刪減樂譜','移除一張牌，讓關鍵和弦更容易入手。',6],
   trill:['裝飾音 · 顫音',live()?'所選牌的基礎效果再結算一次，全副牌最多 3 張。':'選擇一張牌，使它每次演奏時觸發兩次。',5],
   money:['旅人金袋','獲得 '+o.value+' 枚金幣。',8]
 })[o.type]
}
function offers(){
 const b=s.b,phase=s.phase
 const [top,title,desc]=({
   loot:['MOVEMENT RESOLVED　·　'+G.keys[s.act]+' 大調',b.type==='boss'?'樂譜碎片入手':'戰鬥勝利',`擊破${b.name}　·　金幣 +${s.prize?.coins}（共鳴 +${s.prize?.extra}）　·　樂感 +${s.prize?.xp}`],
   event:['VARIATION　·　變奏',...(G.events[s.event]||[])],
   rest:['REST　·　休止符','篝火旁的休止符','餘燼未熄。你可以在這裡休養，或整理一次樂譜。'],
   shop:['ATELIER　·　樂器行','山間樂器行',s.field?'本章可多次回來，已售出的商品不會補貨。':'可購買多件物品，離開後將前往下一小節。']
 })[phase]
 const skip=phase==='loot'?'跳過，領取 '+(live()?6:12)+' 金幣':phase==='shop'?'離開樂器行':s.field?'稍後再來':'繼續前進'
 const story=live()&&phase==='loot'&&b.type==='boss'?`<p class="chapter-close">${C.endings[s.act]}</p>`:''
 return box(top,title,`<p>${desc}</p>${story}<p class="balance">生命 ${s.hp} / ${s.max}　　 金幣 ${s.coins}　　 牌組 ${s.deck.length}${live()?'　　遺物 '+s.relics.length+'/4':''}</p>
 <div class="offers">${s.choices.map((o,i)=>{
 const [title,body,id]=offerText(o)
 const disabled=o.sold||o.price>s.coins||o.hurt>=s.hp||['remove','trill','upgrade'].includes(o.type)&&!s.deck.some(c=>G.eligible(s,o.type,c))
 return `<button class="offer" data-do="take" data-index="${i}" ${disabled?'disabled':''}>${pic('music'+id)}<b>${o.sold?'已售出':o.price?o.price+' 金幣':o.hurt?'消耗 '+o.hurt+' 生命':o.type==='card'?'加入牌組':o.type==='relic'?'獲得遺物':'選擇'}</b><strong>${title}</strong><span>${body}</span></button>`
 }).join('')}</div>`,action('deck','查看牌組')+(live()&&phase==='loot'?action('journal','旅程樂譜'):'')+action('skip',skip,phase==='shop'?'gold':'basic'),'wide')
}
function drawPanel(){
 let html=''
 const phase=popup||(home?'home':s.phase)
 switch(phase){
 case 'help':html=guide();break
 case 'starter':html=sheets.starter(maestro);break
 case 'journal':html=sheets.journal(book(),journalPage,playing);break
 case 'hall':html=sheets.hall(profile.album);break
 case 'tune':html=sheets.puzzle(s,studio);break
 case 'daily':html=challengePanel();break
 case 'map':html=scoreMap();break
 case 'info':html=details();break
 case 'foe':html=opponent();break
 case 'wardrobe':{
   const models=(home||live())?`<div class="models">${J.roles.map((p,i)=>action('face',p.title+' · '+p.name,'',`data-index="${i}" aria-pressed="${face===i}"`)).join('')}</div>`:''
   html=box('行旅造型',G.roles[face].name,models+Lobby.edit(face,look,dir,icon)+'<p>點擊預覽可轉向。造型不會改變牌組或戰鬥能力。</p>',action('close','取消')+action('wear','換上','gold'),'fitting')
   break
 } case 'replace':html=box('新的旅程','重新出發？','<p>目前旅程與本局樂譜會被取代，已獲得的樂感、演奏廳收藏與每日紀錄會保留。</p>',action('close','返回')+action('replace-ok','重新出發','gold'));break
 case 'draw':case 'discard':case 'deck':case 'target':html=cardList();break
 case 'loot':case 'event':case 'shop':case 'rest':html=offers();break
 case 'xp':html=box('MASTERY　·　樂感成長','累積樂感　'+profile.xp,`<p>每次獲勝立即記入樂感，已解鎖的能力從下一次冒險生效。</p><div class="rules">${G.xpLevels.map(([v,n,d])=>row((profile.xp>=v?'✓ ':v+' · ')+n,d)).join('')}</div>`,action('close','返回'));break
 case 'settings':html=box('五聲協奏　·　4.0.1','設定',`<div class="setlist">
  ${action('audio','聲音　'+(profile.sound?'開':'關'))}${action('motion','動態效果　'+(profile.motion?'開':'關'))}
  ${action('speed','快速戰鬥　'+(profile.fast?'開':'關'))}${typeof navigator.vibrate==='function'?action('vibrate','觸覺回饋　'+(profile.vibrate?'開':'關')):hasGame&&live()?action('journal','旅程樂譜'):action('hall','演奏廳')}
  ${hasGame&&live()&&typeof navigator.vibrate==='function'?action('journal','旅程樂譜'):action('help','玩法說明')}${action('xp','樂感成長　'+profile.xp)}
  ${action('daily','每日挑戰')}${action('share','複製試玩網址')}
  ${hasGame?action('export','匯出存檔'):'<button class="basic" disabled>尚無存檔</button>'}${action('import','匯入存檔')}<input type="file" accept=".json,application/json" hidden id="loadfile">
 </div><div class="mixers">${mixKeys.map((k,i)=>`<label>${['配樂','特效','演奏','環境'][i]}<input type="range" min="0" max="100" value="${Math.round((profile[k]??freshMix[k])*100)}" data-volume="${k}"><output>${Math.round((profile[k]??freshMix[k])*100)}</output></label>`).join('')}</div><p>${hasGame?'旅程編號　'+s.seed+'　·　':''}最高傷害　${profile.best}</p>`,(home?'':action('new','選擇新角色'))+action('close',home?'返回':'繼續','gold'));break
 case 'won':case 'lost':{
   const won=phase==='won',best=(live()?profile.concertBest:profile.dailyBest)?.[s.daily]
   html=box(won?'FINALE　·　終章':'DA CAPO　·　再起',won?'始源總譜重現':'樂聲漸息',`<p>${won?(live()?C.endings[3]:'火之祭壇上，四方的樂器合奏出最後的終止式。樂律界再次聽見了自己的聲音。'):'你的樂句止於'+G.movements[s.act]+'。失去的牌會隨風散去，學會的旋律仍在。'}</p><div class="summary">${s.daily?row('每日挑戰',dateLabel(s.daily)+(best?' · 最佳 '+best+' 回合':'')):''}${s.field?row(live()?C.who(s).name:G.roles[s.face].name,'行走 '+s.walked+' 步 · 拾取 '+s.melody+' 個音符'):''}${row('樂譜碎片',s.fragments+' / 4')}${row('擊破敵人',s.wins+' 場　·　'+s.totalTurns+' 回合')}${row('最高傷害',s.highest)}${row('本次樂感','+'+s.earned+'　·　累積 '+profile.xp)}</div>`,(live()?action('journal',icon('note')+' 旅程樂譜'):action('xp','查看成長'))+action('daily',s.daily?'重試挑戰':'每日挑戰')+action('new','再啟旅程','gold'));break
 }
 }
 panel.innerHTML=html?`<div class="veil">${html}</div>`:''
 root.inert=!!html||locked
 fieldView?.pause(!!html||locked)
 Lobby.animate(profile.motion)
 musicScene()
}


function dismissToast(){
 clearTimeout(toastTimer)
 $('#popup').className=''
}
function show(id){
 stopAudition()
 if(popup==='journal'&&id!=='journal'){Music.stop();playing=false;recording=null}
 if(id==='help')guideTab=!home&&s.phase==='field'?4:0
 if(id==='journal')journalPage=recording?0:recentIndex()
 if(id==='wardrobe'){
   modelBackup=[face,look.slice()]
   if(!home){face=s.face;look=s.look.slice()}
   dir='down'
 }
 dismissToast()
 returnTo=popup && ['settings','info','hall'].includes(popup)?popup:''
 popup=id
 $('#tooltip').className=''
 drawPanel()
}
function close(){
 if(popup==='daily')clearChallengeHash()
 if(popup==='wardrobe'&&modelBackup){[face,look]=modelBackup;modelBackup=null}
 if(popup==='journal'){Music.stop();playing=false;recording=null}
 popup=returnTo;returnTo=''
 drawPanel()
}
function audio(){Music.enable(profile.sound,home?0:s.act,home?face:s.face)}
// Audition uses the same performance and tempo as the folio. It is fully
// cancellable and never spends cards, inspiration or resonance.
let rehearsing=false
function stopAudition(){
 if(!rehearsing)return
 rehearsing=false;Music.stop()
 document.querySelectorAll('.audible').forEach(el=>el.classList.remove('audible'))
 const ctl=$('.act [data-do="audition-hand"]')
 if(ctl)ctl.innerHTML=icon('note')+'試聽'
 if(s.phase==='battle'&&$('#hint'))$('#hint').innerHTML=hint(G.preview(s))
}
function auditionHand(){
 if(!live()||locked||s.phase!=='battle'||popup||home)return
 if(rehearsing){stopAudition();return}
 if(!s.b.selected.length){toast('先選 1–4 張牌，即可試聽');return}
 if(!profile.sound||profile.keys===0){toast('請先在設定中開啟聲音並調高演奏音量');return}
 const ids=s.b.selected.slice()
 const bar={act:s.act,finale:s.b.finale,notes:ids.map(id=>{const c=G.card(s,id);return [c.r,c.s]})}
 rehearsing=Music.listen([bar],s.maestro,0,i=>{if(i===-1)stopAudition()},i=>{
   if(!rehearsing)return
   document.querySelectorAll('.audible').forEach(el=>el.classList.remove('audible'))
   if(ids[i])$('.card[data-id="'+ids[i]+'"]')?.classList.add('audible')
   $('.bars4 span:nth-last-child('+(4-i)+')')?.classList.add('audible')
   const chords=Array.from({length:4},(_,j)=>bar.notes[j]?Folio.label(s.act,bar.notes[j][0]):'–')
   $('#hint').innerHTML=chords.map((name,j)=>`<span class="listen-key ${i===j?'audible':''}">${name}</span>`).join('')
 })
 if(!rehearsing){toast('此裝置目前無法播放聲音');return}
 const ctl=$('.act [data-do="audition-hand"]')
 if(ctl)ctl.innerHTML=icon('pause')+'停止'
}
function chooseCard(id) {
 stopAudition()
 dismissToast()
 const b=s.b
 if(!b.selected.includes(id) && b.selected.length>=4) {toast('樂句已滿，點選已選牌即可撤回');return}
 G.select(s,id)
 if(b.selected.includes(id))Music.chord(G.card(s,id).r)
 else Music.fx('off')
 render(false)
}
function finishTurn(p){
 if(p)profile.best=Math.max(profile.best,p.hit)
 if(s.phase==='loot'||s.phase==='won'){
   if(live())Folio.record(profile.album,s)
   profile.xp+=s.prize.xp
   Music.signal(true)
 }else if(s.phase==='lost')Music.signal(false)
 if(s.phase==='won'||s.phase==='lost'){profile.runs++;rememberDaily()}
 locked=false;render()
}
function updateMeter(which,value,max){
 const bar=$('.hud.'+which+' .life')
 if(!bar)return
 bar.querySelector('i').style.width=Math.max(0,value)*100/max+'%'
 bar.querySelector('b').innerHTML=`${Math.max(0,value)} <em>/ ${max}</em>`
}
async function play(){
 if(s.phase!=='battle'||locked)return
 const p=G.preview(s),b=s.b
 if(!p.valid){if(live())toast('請先選 1–4 張牌，數字表示演奏順序');else{suggest();toast('已選好推薦牌，按「演奏」出牌')}return}
 locked=true;root.inert=true
 const cards=b.selected.map(id=>G.card(s,id))
 try{
   const spacing=Music.play(cards,p)||(!profile.motion||profile.fast?82:150)
   const ordered=Music.arrange(cards,p)
   if(profile.motion){
     for(const card of ordered){
       $('.card[data-id="'+card.id+'"]')?.classList.add('sounding')
       await new Promise(resolve=>setTimeout(resolve,spacing))
     }
   }
   if(!profile.motion&&live()&&profile.sound)await new Promise(resolve=>setTimeout(resolve,Math.min(245,spacing*(ordered.length-1))))
   const text=[p.title,p.crack?'命中弱點':'',p.hand==='散牌'||p.crack?'':p.hand,p.cadence&&!p.title?p.cadence:''].filter(Boolean).join(' · ')
   $('#flourish').textContent=text
   Music.fx('cast')
   await BattleFX.cast({...p,maestro:s.maestro,fast:profile.fast,kill:p.hit>=b.hp,reduced:!profile.motion,onImpact(kind){
     if(kind==='hit'&&live())Music.impact({...p,kill:p.hit>=b.hp})
     else Music.fx(kind)
     if(profile.vibrate)navigator.vibrate?.(p.finale?[21,34,14]:13)
     if(p.combo>1&&(!live()||p.combo===4&&!p.finale))Music.fx('combo')
     updateMeter('monster',b.hp-p.hit,b.max)
     if(p.heal)updateMeter('player',s.hp+p.heal,s.max)
   }})
 }catch(e){console.warn('演奏特效已略過',e)}
 G.perform(s)
 finishTurn(p)
 if(s.phase==='reaction' && !p.interrupt&&!p.foe.heal)Music.fx('incoming')
}
async function respond(id){
 if(s.phase!=='reaction'||locked)return
 const r=G.responses(s).find(x=>x.id===id)
 if(!r)return
 locked=true;root.inert=true
 const b=s.b
 try{
   $('.decision[data-rid="'+r.id+'"]')?.classList.add('acting')
   await BattleFX.enemy({...r,maestro:s.maestro,fast:profile.fast,reduced:!profile.motion,onImpact(kind){
     Music.fx(kind)
     if(kind==='block'&&r.perfect)Music.fx('perfect')
     if(profile.vibrate)navigator.vibrate?.(kind==='hurt'?[24,23,34]:12)
     if(kind==='hurt'||kind==='heal'||kind==='break')updateMeter('player',s.hp-r.damage+r.heal,s.max)
     if(kind==='counter'||kind==='heal')updateMeter('monster',b.hp-r.reflected+r.enemyHeal,b.max)
   }})
 }catch(e){console.warn('回應特效已略過',e)}
 G.respond(s,r.id)
 finishTurn()
 if(s.phase==='battle')toast(r.title+' · '+r.desc)
}
function suggest(){
 if(s.phase!=='battle')return
 if(!G.inspire(s)){toast('每場只有一次靈感');return}
 Music.fx('swap')
 render(false)
 if(live()){
   const p=G.preview(s)
   toast((p.title||p.cadence||p.hand)+' · 攻擊 '+p.hit+'、護盾 '+p.block+'。可調整後演奏')
 }
}


function applyReward(index,id){
 const shop=s.phase==='shop',healing=s.choices[index]?.type==='heal',oldAct=s.act,wasLoot=s.phase==='loot'
 if(!G.take(s,index,id)){toast('無法選擇此項目');return}
 popup=returnTo=''
 Music.fx(healing?'heal':shop?'coin':'combo')
 render()
 if(fieldView&&s.phase==='field'&&wasLoot){
   if(oldAct!==s.act)fieldView.alert('第'+G.numerals[s.act]+'樂章　·　'+G.movements[s.act])
   else if(J.progress(s)===J.required(s))fieldView.alert(J.active(s,J.point(s,'rest'))&&s.hp<s.max*.7?'山門已開 · 建議先到營火休養':'山門已開　·　準備迎戰'+G.bosses[s.act][1])
   else if(live()&&J.progress(s)===2)fieldView.alert('鳴音草中出現了守關獸 · '+C.guardians[s.act][1])
   else fieldView.alert('戰鬥勝利　·　再擊敗 '+(J.required(s)-J.progress(s))+' 隻噪音獸')
 }
 if(shop&&index>=0)toast('已購得，還剩 '+s.coins+' 金幣')
}
function recentIndex(){
 const rows=book().score
 return Math.max(0,rows?.findIndex(x=>x.battle===rows.at(-1)?.battle)??0)
}
function jumpBar(to,run=playing){
 Music.stop()
 playing=false
 journalPage=Math.max(0,Math.min(to,book().score.length-1))
 if(run){
   if(!profile.sound||profile.keys===0){
     toast('請在設定中開啟聲音並調高演奏音量')
   }else{
     playing=Music.listen(book().score,book().maestro,journalPage,i=>{
       if(popup!=='journal')return
       if(i===-1){playing=false;journalPage=0}
       else journalPage=i
       drawPanel()
     },beat=>{
       if(popup!=='journal')return
       $('.scoreline .now')?.classList.remove('now')
       $('.scoreline [data-beat="'+beat+'"]')?.classList.add('now')
     })
     if(!playing)toast('目前無法播放，可先匯出 MIDI')
   }
 }
 drawPanel()
}
function exportMidi(){
 const source=book()
 if(!source.score?.length)return
 const data=Folio.midi(source.score,source.maestro)
 const url=URL.createObjectURL(new Blob([data],{type:'audio/midi'}))
 const a=document.createElement('a')
 a.href=url;a.download='Chord-SAGA-'+C.who(source).id+'-'+source.seed+'.mid'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function exportFile(){
 const url=URL.createObjectURL(new Blob([JSON.stringify({s,profile})],{type:'application/json'}))
 const a=document.createElement('a');a.download='Chord-SAGA-'+s.seed+'.json';a.href=url;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function importFile(f){
 if(!f)return
 try {
   if(f.size>850000)throw Error()
   const raw=await f.text(), data=JSON.parse(raw)
   const t=data.s,z=data.profile
   if(/[<>"&]/.test(JSON.stringify(data).replace(/"/g,''))||raw.includes('\\"')||raw.includes('\\u'))throw Error()
   if(!['field','battle','reaction','won','lost','event','shop','map','rest','loot','tune'].includes(t.phase)||!t.b||!Array.isArray(t.deck)||t.deck.length>50||!t.deck.every(c=>Number.isInteger(c.id)&&G.catalog[c.r]&&G.suits[c.s])||!G.faces[t.face]||!G.movements[t.act]||!Number.isFinite(z.xp)||!Array.isArray(t.route)||!Array.isArray(t.relics)||!t.relics.every(k=>Array.isArray(G.relicInfo(t,k))))throw Error()
   G.restore(t)
   if(G.modern(t)&&!t.score.every(Folio.valid))throw Error()
   if(t.phase==='tune'&&(!G.modern(t)||t.field.source!=='tune'))throw Error()
   G.preview(t)
   if(t.phase==='reaction'&&G.responses(t).length!==2)throw Error()
   if(t.daily!==undefined && (!Number.isInteger(t.daily)||t.daily!==t.seed||t.daily<20000101||t.daily>20991231))throw Error()
   if(z.concertBest!==undefined && (!z.concertBest||typeof z.concertBest!=='object'||Array.isArray(z.concertBest)||!Object.entries(z.concertBest).every(([d,v])=>/^20[0-9]{6}$/.test(d)&&Number.isInteger(v)&&v>0)))throw Error()
   if(z.dailyBest!==undefined && (!z.dailyBest||typeof z.dailyBest!=='object'||Array.isArray(z.dailyBest)||!Object.entries(z.dailyBest).every(([d,v])=>/^20[0-9]{6}$/.test(d)&&Number.isInteger(v)&&v>0)))throw Error()
   if(!confirm('匯入後將取代目前的旅程，並保留兩份存檔中較高的累積樂感。'))return
   const previous=s,oldProfile=profile,oldHome=home,oldHasGame=hasGame
   try {
     s=t;z.xp=Math.max(z.xp,profile.xp)
     for(const [day,turns] of Object.entries(profile.dailyBest||{})){
       z.dailyBest??={}
       z.dailyBest[day]=Math.min(z.dailyBest[day]||Infinity,turns)
     }
     for(const [day,turns] of Object.entries(profile.concertBest||{})){
       z.concertBest??={}
       z.concertBest[day]=Math.min(z.concertBest[day]||Infinity,turns)
     }
     z.album=Folio.album(z.album)
     for(const [i,entry] of Object.entries(profile.album))z.album[i]=Folio.better(z.album[i],entry)
     profile=z;profile.concertSeen=true;maestro=s.maestro??0;studio=[];face=s.face;look=s.look?.slice()||defaultLook(face);hasGame=true;home=false;popup=returnTo='';render();audio()
   } catch {s=previous;home=oldHome;hasGame=oldHasGame;profile=oldProfile;popup='settings';render();throw Error()}
   toast('存檔已載入')
 } catch{toast('無法讀取這份存檔，請選擇遊戲匯出的 JSON 檔。')}
}
function doAction(act,el){
 if(locked||fieldView?.busy)return
 if(act!=='audition-hand')stopAudition()
 dismissToast()
 const d=el?.dataset||{},id=Number(d.id),i=Number(d.index)
 $('#tooltip').className=''
 audio()
 switch(act){
 case 'card':chooseCard(id);break
 case 'finale':
   if(G.finale(s)){if(s.b.finale){Music.fx('finale');toast(C.who(s).effect)}else Music.fx('off');render(false)}
   else if(live())toast('還差 '+(C.cost-s.b.res)+' 共鳴 · 組牌型、終止式或出方塊')
   break
 case 'clear':s.b.selected=[];render(false);break
 case 'swap':
   if(G.exchange(s)){Music.fx('swap');render(false);toast('已換牌，本回合仍可演奏')}
   else toast(s.b.swap?'先選擇要換掉的牌':live()?'本場換牌已用完':'本回合的換牌次數已用完')
   break
 case 'play':play();break
 case 'suggest':suggest();break
 case 'respond':respond(d.rid);break
 case 'audio':profile.sound=!profile.sound;audio();if(profile.sound)Music.chord(1);render();break
 case 'speed':profile.fast=!profile.fast;render();break
 case 'vibrate':profile.vibrate=!profile.vibrate;if(profile.vibrate)navigator.vibrate?.(15);render();break
 case 'audition-hand':auditionHand();break
 case 'audition':Music.chord(i);break
 case 'hall':show('hall');break
 case 'record':
   if(profile.album[i]){recording=profile.album[i];show('journal')}
   break
 case 'journal':if(live())show('journal');break
 case 'listen':jumpBar(journalPage,!playing);break
 case 'next-bar':jumpBar(journalPage+1);break
 case 'back-bar':jumpBar(journalPage-1);break
 case 'rewind':jumpBar(0);break
 case 'recent':jumpBar(recentIndex());break
 case 'midi':exportMidi();break
 case 'tune-key':{
   if(s.phase!=='tune')break
   const q=C.passages[s.act]
   if(studio.includes(i)){studio.splice(studio.indexOf(i),1);Music.fx('off')}
   else if(studio.length<q[3]){studio.push(i);Music.chord(q[4][i][0])}
   else toast('已彈滿，撤回任一張或點清空')
   if(C.solved(s.act,studio))Music.fx('perfect')
   drawPanel();break
 }
 case 'tune-reset':studio=[];drawPanel();break
 case 'tune-commit':
   if(G.tune(s,studio)){studio=[];Music.fx('finale');render();fieldView.alert('試音臺已喚醒　·　開戰共鳴 +12')}
   break
 case 'motion':profile.motion=!profile.motion;render();break
 case 'export':exportFile();break
 case 'import':$('#loadfile').click();break
 case 'close':close();break
 case 'tab':guideTab=i;drawPanel();break
 case 'normal':case 'hard':hard=act==='hard';render();toast(hard?'狂想　·　換牌 1 次，敵人更強，擊敗領主回復 5':'原奏　·　換牌 2 次，擊敗領主回復 10');break
 case 'daily':challengeDay=!home&&s.daily||today();show('daily');break
 case 'today':challengeDay=today();clearChallengeHash();drawPanel();break
 case 'daily-start':beginRun(true);break
 case 'daily-link':copyLink(true);break
 case 'share':copyLink();break
 case 'new':case 'choose':
   maestro=s.maestro??0;avatarPinned=false;face=s.face;hard=!!s.hard;dir='down';look=s.look?.slice()||defaultLook(face)
   popup=returnTo='';home=true;render();break
 case 'maestro':
   maestro=i
   if(!avatarPinned){face=C.masters[i].avatar;look=defaultLook(face)}
   render();Music.chord([1,4,3,6,5][i]);break
 case 'face':
   face=i;look=defaultLook(face);drawPanel();Music.fx('step')
   break
 case 'outfit':case 'dye':case 'turn-model':changeModel(act,i);break
 case 'wear':
   avatarPinned=true
   if(!home){s.look=look.slice();if(live())s.face=face}
   modelBackup=null;rememberLook();popup=returnTo='';render();break
 case 'start':if(canResume())show('replace');else beginRun();break
 case 'replace-ok':beginRun();break
 case 'resume':
   if(hasGame){profile.concertSeen=true;home=false;maestro=s.maestro??0;face=s.face;look=s.look?.slice()||defaultLook(face);popup=returnTo='';render()}
   break
 case 'interact':fieldView?.interact();break
 case 'walk':
   if(popup==='map'||popup==='foe'){popup=returnTo='';drawPanel()}
   fieldView?.walk(d.spot)
   break
 case 'guide-to':if(s.phase==='field')fieldView?.walk(J.goal(s).id);break
 case 'engage':
   if(G.interact(s,arrivalID)){popup=returnTo='';Music.fx('incoming');render()}
   break
 case 'go':
   if(G.travel(s,d.type)){audio();Music.tone(62,0);Music.tone(69,.1);render()}
   break
 case 'take':{
   const o=s.choices[i]
   if(['remove','upgrade','trill'].includes(o.type)){pickIndex=i;show('target')}
   else applyReward(i)
   break
 }
 case 'target':if(popup==='target')applyReward(pickIndex,id);break
 case 'skip':applyReward(-1);break
 case 'starter':case 'map':case 'help':case 'settings':case 'draw':case 'discard':case 'info':case 'deck':case 'xp':case 'wardrobe':show(act);break
 }
}
let suppressUntil=0
// Suppress only the synthetic click from a swipe or long press, not the
// player's next deliberate tap on another card or the perform button.
document.addEventListener('pointerdown',()=>{suppressUntil=0},true)
document.addEventListener('click',e=>{
 if(performance.now()<suppressUntil)return
 const el=e.target.closest('button[data-do]')
 if(el&&!el.disabled)doAction(el.dataset.do,el)
 else if(e.target.classList.contains('veil')&&popup)close()
})
document.addEventListener('input',e=>{
 const k=e.target.dataset.volume
 if(!mixKeys.includes(k))return
 profile[k]=Number(e.target.value)/100
 e.target.nextElementSibling.value=e.target.value
 audio();musicScene();save()
})
document.addEventListener('change',e=>{
 if(e.target.id==='loadfile')importFile(e.target.files[0])
 if(e.target.id==='folio-position')jumpBar(+e.target.value)
})
document.addEventListener('keydown',e=>{
 if(locked||fieldView?.busy||e.metaKey||e.altKey||e.ctrlKey)return
 if(!popup&&!home&&fieldView&&fieldView.key(e))return
 if(e.repeat)return
 const focused=e.target.closest('button')&&e.target.matches(':focus-visible')
 if(home&&!popup){
   if(['1','2','3','4','5','ArrowLeft','ArrowRight'].includes(e.key)){
     const index=e.key==='ArrowLeft'?(maestro+4)%5:e.key==='ArrowRight'?(maestro+1)%5:Number(e.key)-1
     e.preventDefault();doAction('maestro',{dataset:{index}});return
   }
   if(e.key==='Enter'&&!focused){e.preventDefault();doAction('start')}
   if(e.key==='Escape'&&canResume())doAction('resume')
   return
 }
 if(!popup&&s.phase==='field'){
   if(['e','E',' ','Enter'].includes(e.key)&&(!focused||e.key.toLowerCase()==='e')){e.preventDefault();doAction('interact')}
   else if(e.key.toLowerCase()==='m')doAction('map')
   else if(e.key==='Escape')doAction('settings')
   else if(e.key==='?')doAction('help')
   return
 }
 if(popup==='map'&&e.key.toLowerCase()==='m'){close();return}
 if(e.key==='Escape') {
   if(popup)close()
   else if(!home&&s.phase==='battle')doAction('clear')
   else if(!home&&s.phase==='tune')doAction('skip')
   return
 }
 if(!popup&&s.phase==='reaction'){
   if(['1','2'].includes(e.key)){audio();dismissToast();respond(G.responses(s)[Number(e.key)-1].id)}
   return
 }
 if(popup||s.phase!=='battle')return
 const id=s.b.hand[Number(e.key)-1]
 if(id){audio();chooseCard(id)}
 else if(['Enter',' '].includes(e.key)){
   if(e.target.closest('button')&&e.target.matches(':focus-visible'))return
   e.preventDefault();doAction('play')
 }else if(e.key.toLowerCase()==='f'&&live())doAction('finale')
 else if(e.key.toLowerCase()==='p'&&live())doAction('audition-hand')
 else if(e.key.toLowerCase()==='r')doAction('swap')
 else if(e.key.toLowerCase()==='s')doAction('suggest')
 else if(e.key==='?')doAction('help')
})
function tip(target){
 const c=G.card(s,+target.dataset.id)
 const t=$('#tooltip'),r=target.getBoundingClientRect()
 t.innerHTML=cardInfo(c);t.className='shown'
 t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,r.left+r.width/2-t.offsetWidth/2))+'px'
 t.style.top=Math.max(8,Math.min(r.top,$('#hint').getBoundingClientRect().top)-t.offsetHeight-9)+'px'
}
root.addEventListener('pointerover',e=>{
 const el=e.target.closest('.card')
 if(el&&!drag&&!locked&&e.pointerType==='mouse'&&!el.contains(e.relatedTarget)&&!el.classList.contains('chosen'))tip(el)
})
root.addEventListener('pointerout',e=>{
 const el=e.target.closest('.card')
 if(el&&!el.contains(e.relatedTarget)&&!drag)$('#tooltip').className=''
})
root.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.card')
 if(!el||e.button!==0||locked||drag)return
 const id=Number(el.dataset.id)
 drag={el,id,x:e.clientX,y:e.clientY}
 if(e.pointerType!=='mouse'&&el.dataset.id)drag.hold=setTimeout(()=>{if(drag){tip(el);drag.long=true}},450)
})
document.addEventListener('pointermove',e=>{
 if(!drag)return
 const d=drag
 if(!d.ghost && Math.hypot(e.clientX-d.x,e.clientY-d.y)<10)return
 if(!d.ghost) {
   clearTimeout(d.hold)
   $('#tooltip').className=''
   d.ghost=document.createElement('div')
   d.ghost.className='ghostcard';d.ghost.textContent=label(G.card(s,d.id))+'　'+G.degree(G.card(s,d.id))
   document.body.append(d.ghost)
 }
 d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'

})
function drop(e){
 if(!drag)return
 const d=drag;drag=null;clearTimeout(d.hold)
 if(d.ghost||d.long)suppressUntil=performance.now()+300
 if(d.long)$('#tooltip').className=''
 d.ghost?.remove()
 if(!d.ghost||e.type==='pointercancel')return
 if(locked||s.phase!=='battle'||popup)return
 const up=e.clientY<d.y-15,down=e.clientY>d.y+15
 if((up&&!s.b.selected.includes(d.id))||(down&&s.b.selected.includes(d.id))){audio();chooseCard(d.id)}
}
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop)
render()
if(loadWarning)toast('舊存檔無法載入，原檔將保留至你開始新旅程。')
})()

