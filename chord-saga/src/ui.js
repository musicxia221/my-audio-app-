(() => {
'use strict'
const G=Saga, $=q=>document.querySelector(q), root=$('#game'), panel=$('#dialogs')
const SAVE='chordsaga.v1'
const asset=id=>window.SAGA_ART?.[id]||`assets/${id}.webp`
const ico={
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
const file=read()
let profile=file?.profile||{xp:0,sound:true,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,runs:0,best:0}
let s=file?.s?G.restore(file.s):G.fresh(Date.now(),0,profile.xp,true)
let popup='',pickIndex=-1,locked=false,toastTimer,drag,guideTab=0,returnTo='',quickReset=false,hard=!!s.hard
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
 const best=profile.dailyBest?.[challengeDay]
 const current=s.daily===challengeDay
 const foot=(challengeDay===today()?'':action('today','回到今日'))+action('daily-link','複製挑戰連結')+action('daily-start',current?'重試這一局':'開始挑戰','gold')
 return box('DAILY　·　'+dateLabel(challengeDay),'每日挑戰',
   `<p>這一局大家都戴上「${G.faces[challengeDay%3][0]}」，從相同的手牌與路線出發。比一比誰能用更少回合找回四張樂譜。</p>
   <div class="rules">${row('公平開局','原奏難度，停用樂感加成。選牌、換牌與沿途選擇會改變後續牌序。')}
   ${row('本機最佳',best?best+' 回合通關':'尚未通關。可以不限次數重試。')}
   ${row('每日換局','台北時間午夜更新。分享連結後，朋友可以重玩這一天的挑戰。')}</div>
   ${s.started&&!['won','lost'].includes(s.phase)?'<p>開始挑戰會取代目前的旅程，已累積的樂感會保留。</p>':''}`,foot)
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
 const history=profile.dailyBest||{}
 history[s.daily]=Math.min(history[s.daily]||Infinity,s.totalTurns)
 profile.dailyBest=Object.fromEntries(Object.entries(history).slice(-60))
}
function clearChallengeHash(){
 if(!challengeFromUrl())return
 try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
}
if(challengeFromUrl()&&s.daily!==challengeDay)popup='daily'
window.addEventListener('hashchange',()=>{
 const day=challengeFromUrl()
 if(day&&!locked){challengeDay=day;show('daily')}
})


function save(){
  try{localStorage.setItem(SAVE,JSON.stringify({profile,s}))}
  catch{if(!window.storageWarned){toast('目前無法儲存進度，請保留這個分頁');window.storageWarned=true}}
}
function toast(msg){
  const e=$('#popup')
  e.textContent=msg;e.className='show'
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.className='',2200)
}
function chapter() {return `${s.daily?'挑戰 · ':s.hard?'狂想 · ':''}第${G.numerals[s.act]}樂章`}
function header(){
 const steps=s.route.map((_,i)=>`<i class="${i===s.step?'here':i<s.step?'past':''}"></i>`).join('')
 return `<header>
   <button class="brand" data-do="help" aria-label="和弦戰紀 · 遊戲指南">${icon('lyre')}<span>和弦戰紀<small>CHORD SAGA</small></span></button>
   <button class="location" data-do="map" aria-label="樂章地圖" title="查看小節路線"><span>${chapter()}<em>·</em>${G.movements[s.act]}</span><span class="pathdots">${steps}</span></button>
   <nav><button class="money" data-do="info" aria-label="金幣與收藏">${icon('coin')}${s.coins}</button><span class="vline"></span>
    ${button('map','map','樂章地圖')}${button('help','book','遊戲指南')}${button('audio',profile.sound?'volume':'mute',profile.sound?'關閉聲音':'開啟聲音')}${button('settings','gear','設定')}</nav>
 </header>`
}
const pic=(id,css='')=>`<img class="${css}" src="${asset(id)}" alt="" draggable="false">`
const health=(hp,max)=>`<div class="meter"><i style="width:${100*hp/max}%"></i></div>`
const label=c=>G.ranks[c.r]+G.suits[c.s]
function stage(){
 const b=s.b,foe=G.intent(s),enemy=s.phase==='reaction'
 return `<section class="scene ${enemy?'responding':''}">
  ${pic('act'+s.act,'backdrop')}
  <div class="actor bard">${pic('hero')}</div>
  <div class="actor foe ${b.sprite}">${pic(b.sprite)}</div>
  <div class="embers">${Array.from({length:23},(_,i)=>`<i style="left:${(i*37)%100}%;bottom:${i*21%56}%;animation-delay:-${i*.37}s;animation-duration:${4+i%6}s"></i>`).join('')}</div>
  <div class="shadow"></div>
  <div class="hud player">
    <button class="character" data-do="info"><strong>尋音者</strong><small>${icon('mask')}${G.faces[s.face][0]}${icon('next')}</small></button>
    <div class="life">${icon('heart')}${health(s.hp,s.max)}<b>${s.hp} <em>/ ${s.max}</em></b></div>
  </div>
  <div class="turn"><small>第 ${b.turn} 回合</small><span>${deco} ${enemy?'敵方回合':'你的回合'} ${deco}</span></div>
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
 return `<b>${G.name(c)}　${spec[1]}</b><br>攻擊 ${v.hit}　護盾 ${v.block}${c.s===2?'　共鳴 +4':''}<br>${spec[6]}${c.trill?' · 顫音雙奏':''}${c.level?' · 強化 +'+c.level:''}`
}
function faceCard(c,i,len){
 const spec=G.catalog[c.r],chosen=s.b.selected.includes(c.id)
 const v=G.stats(s,c),offset=i-(len-1)/2
 const line=[v.hit?icon('hit')+v.hit:'',v.block?icon('shield')+v.block:'',c.s===2?icon('star')+'4':''].filter(Boolean).join(' ')
 return `<button data-do="card" data-id="${c.id}" aria-label="${G.name(c)}，攻擊 ${v.hit} 護盾 ${v.block}" aria-pressed="${chosen}" class="card ${red(c)} ${chosen?'chosen':''}" style="--angle:${offset*2.1}deg;--drop:${offset*offset*.18}em;--z:${i+1}">
   <span class="paper">
     <span class="pip">${G.ranks[c.r]}<small>${G.suits[c.s]}︎</small></span>
     <span class="beatcost">${spec[1]}</span>
     ${pic('music'+art(c),'illustration')}
     <span class="cardtitle">${spec[0]}</span>
     <span class="cardstats">${line}</span>
     ${c.trill||c.level?`<span class="enchanted">${c.trill?'tr ':''}${c.level?'+'+c.level:''}</span>`:''}
   </span>${chosen?`<span class="order">${icon('check')}</span>`:''}
 </button>`
}
function pile(id,title){
 return `<button class="pile ${id}" data-do="${id}"><span class="back"><i>${icon('lyre')}</i></span><span>${title} <b>${s.b[id].length}</b></span></button>`
}
function hint(p){
 if(!p.valid) {
  const foe=p.foe
  const msg=foe.heavy?'可用 5 ＋ 6 打斷重擊':s.b.turn===1&&!s.wins?'對子、順子或同花可加攻':'組出牌型或和弦可連奏'
  return `<span>選 1–4 張牌</span><span class="tipsep">·</span><b>${msg}</b>`
 }
 return `<b>${p.hand!=='散牌'||!p.cadence?p.hand:''}${p.cadence?(' '+p.cadence):''}</b>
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
  <div class="defensetip">${p.interrupt?'重擊已被打斷，你有機會追擊或回復生命。':f.heal?'追擊可阻止敵方回復，調息則讓雙方休整。':'防守額外抵擋 6 點傷害。反擊會在承受攻擊後還手。'}</div>
 </div>`
}
function table(){
 const b=s.b,p=G.preview(s)
 const rim=`<div class="rim">${deco}</div>`
 if(s.phase==='reaction')return rim+responseTable()
 return rim+`<div class="playrow">
   <button class="res" data-do="info" title="查看共鳴和遺物">${icon('star')} 共鳴 <b>${b.res}</b>${health(b.res,100)}</button>
   <div id="hint" aria-live="polite">${hint(p)}</div>
   <button class="combo" data-do="help" aria-label="查看連奏規則">${b.combo?`<b>${b.combo} 連奏</b>　`:''}${[0,1,2,3].map(i=>`<i class="${i<b.selected.length?'lit':''}"></i>`).join('')}</button>
 </div>
 <div class="handarea">
  ${pile('draw','抽牌堆')}
  <div class="hand">${b.hand.map((id,i)=>faceCard(G.card(s,id),i,b.hand.length)).join('')}</div>
  ${pile('discard','棄牌堆')}
 </div>
 <div class="act">
  <button class="exchange" data-do="swap" ${b.swap?'':'disabled'}>${icon('swap')}換牌 <small>${b.swap} 次</small></button>
  <button class="perform" data-do="play">${icon('play')}演奏<span>${b.selected.length} / 4</span></button>
  <button class="recommend" data-do="suggest">${icon('note')}推薦選牌</button>
  ${b.selected.length?button('clear','undo','清空選牌'):''}
 </div>`
}
function musicScene(){
 const phase=popup==='daily'?'choose':['map','choose'].includes(popup)?popup:s.phase
 Music.scene({phase,act:s.act,type:s.b.type,sprite:s.b.sprite,turn:s.b.turn,danger:s.hp<=s.max*.28||G.intent(s).heavy,face:s.face,volume:profile.volume??.74,sfx:profile.sfx??.85})
}
function render(full=true){
 document.body.classList.toggle('reduced',!profile.motion)
 if(full){BattleFX.clear();root.innerHTML=header()+stage()+'<section class="table"></section>'}
 $('.table').innerHTML=table()
 $('#tooltip').className=''
 drawPanel()
 if(full&&s.phase==='reaction')BattleFX.warn({heavy:s.b.pending.foe.heavy,kind:G.responses(s)[0]?.kind,reduced:!profile.motion})
 save()
}


const iconMap={fight:'hit',event:'star',rest:'fire',elite:'bolt',boss:'crown',shop:'shop'}
const nodeTitles={fight:'遭遇戰',event:'變奏',rest:'休止符',elite:'精英戰',boss:'領主',shop:'樂器行'}
function action(a,t,cl='basic',rest=''){return `<button data-do="${a}" class="${cl}" ${rest}>${t}</button>`}
const row=(title,txt)=>`<div class="rule"><b>${title}</b><span>${txt}</span></div>`
function box(top,title,body,foot='',kind=''){
 return `<section role="dialog" aria-modal="true" aria-label="${title}" class="box ${kind}">${popup?button('close','close','返回'):''}<div class="kicker">${deco}${top}${deco}</div><h2>${title}</h2>${body}${foot?`<div class="foot">${foot}</div>`:''}</section>`
}
function scoreMap(){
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
 const f=G.faces[s.face]
 return box('SEEKER　·　尋音者',f[0],`<p>生命 ${s.hp} / ${s.max}　·　金幣 ${s.coins}　·　樂譜碎片 ${s.fragments} / 4</p>
  <div class="rules">${row(f[1],f[2])}${row(f[3],f[4])}${s.relics.map(k=>row(...G.relics[k])).join('')}
  ${row('共鳴 '+s.b.res+' / 100','終止式 +15，組成牌型 +10，方塊每張 +4。每 20 共鳴多獲 4 金幣，達 50 時獎勵牌附帶強化。')}
  ${s.b.log?row('上一樂句',s.b.log):''}</div>`,action('deck',icon('cards')+' 我的牌組')+action('xp','樂感成長')+(!s.started&&!s.daily?action('choose','更換面具','gold'):''))
}
function faces(){
 return box('OVERTURE　·　指揮家聖殿',quickReset?'展開新旅程':'靈魂面具',`<p>混沌噪音撕裂了始源總譜。選擇你的流派，尋回散落在四個樂章的碎片。</p>
 <div class="tabs mode">${action('normal','原奏',!hard?'active':'')}${action('hard','狂想',hard?'active':'')}</div>
 <p>${hard?'敵人生命提高 28%，傷害提高，擊敗領主只回復 8 點生命。':'原奏難度適合初次冒險。擊敗領主回復 18 點生命。'}</p>
 <div class="offers">${G.faces.map(([name,skill,effect,item,description,id],i)=>`<button class="offer" data-do="face" data-index="${i}">${pic('music'+id)}<strong>${name}</strong><b>${skill}</b><span>${effect}</span><span>${item} · ${description}</span></button>`).join('')}</div>`,s.started&&!['won','lost'].includes(s.phase)?'選擇面具後會取代目前的冒險，已獲得的樂感會保留。':'','wide')
}
function guide(){
 const gs=['戰鬥','撲克牌型','和弦牌','操作']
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
 row('試奏','第一局選 3、4、5、6 可同時組成順子與阻礙進行。攻擊 61，護盾 8。'),
 G.catalog.slice(1).map(([title,degree,,hit,def,beats,info],i)=>row(G.ranks[i+1]+' · '+degree+' '+title,'基礎攻擊 '+hit+'、護盾 '+def+'。'+info+'。')).join(''),
 row('編排','點擊手牌選取，或向上滑動手牌。再點一次或往下滑可撤回。')+
 row('換牌','先選 1 至 4 張，再按換牌。每回合可免費換一次，不會結束回合。')+
 row('鍵盤','1–6 選牌，S 推薦，空白鍵演奏，R 換牌，Esc 清空或返回。敵方回合用 1、2 應對。')+
 row('看牌','滑鼠停在卡上可看詳情。手機長按看牌。點擊兩側牌堆可查看牌張。')+
 row('存檔','每次行動後自動保存在此瀏覽器。可在設定中匯出存檔，再於其他裝置載入。')
 ]
 return box('CODEX　·　樂律手冊','遊戲指南',`<div class="tabs">${gs.map((t,i)=>action('tab',t,i===guideTab?'active':'',`data-index="${i}"`)).join('')}</div><div class="rules">${pages[guideTab]}</div>`,action('close','返回','gold'))
}
function cardList(){
 const target=popup==='target'?s.choices[pickIndex]:null
 const all=target||popup==='deck'
 const cards=all?s.deck:s.b[popup].map(id=>G.card(s,id))
 const heading=target?offerText(target)[0]:({draw:'抽牌堆',discard:'棄牌堆',deck:'我的牌組'})[popup]
 return box(`${cards.length} 張牌　·　${target?'選擇目標':'依點數排列'}`,heading,`<div class="collection">${cards.slice().sort((a,b)=>a.r-b.r||a.s-b.s).map(c=>`<button class="listcard" data-do="target" data-id="${c.id}" ${target&&G.eligible(s,target.type,c)?'':'disabled'}>${pic('music'+art(c))}<span>${cardInfo(c)}</span></button>`).join('')||'<p>此處目前沒有牌。</p>'}</div>`,action('close','返回','basic'),'wide')
}
function offerText(o){
 if(o.type==='relic') return G.relics[o.key]
 if(o.type==='card')return [G.name(o.card)+(o.card.level?' +'+o.card.level:''),cardInfo(o.card).split('<br>').slice(1).join('<br>'),art(o.card)]
 return ({
   life:['生命之歌','生命上限與目前生命各增加 8 點。',0],
   heal:['休養','回復 '+o.value+' 點生命。',0],
   upgrade:['調音','選一張牌，永久提高本局傷害或護盾 3 點。',1],
   remove:['刪減樂譜','移除一張牌，讓關鍵和弦更容易入手。',6],
   trill:['裝飾音 · 顫音','選擇一張牌，使它每次演奏時觸發兩次。',5],
   money:['旅人金袋','獲得 '+o.value+' 枚金幣。',8]
 })[o.type]
}
function offers(){
 const b=s.b,phase=s.phase
 const [top,title,desc]=({
   loot:['MOVEMENT RESOLVED　·　'+G.keys[s.act]+' 大調',b.type==='boss'?'樂譜碎片入手':'戰鬥勝利',`擊破${b.name}　·　金幣 +${s.prize?.coins}（共鳴 +${s.prize?.extra}）　·　樂感 +${s.prize?.xp}`],
   event:['VARIATION　·　變奏',...(G.events[s.event]||[])],
   rest:['REST　·　休止符','篝火旁的休止符','餘燼未熄。你可以在這裡休養，或整理一次樂譜。'],
   shop:['ATELIER　·　樂器行','山間樂器行','可購買多件物品，離開後將前往下一小節。']
 })[phase]
 const skip=phase==='loot'?'跳過，領取 12 金幣':phase==='shop'?'離開樂器行':'繼續前進'
 return box(top,title,`<p>${desc}</p><p class="balance">生命 ${s.hp} / ${s.max}　　 金幣 ${s.coins}　　 牌組 ${s.deck.length}</p>
 <div class="offers">${s.choices.map((o,i)=>{
 const [title,body,id]=offerText(o)
 const disabled=o.sold||o.price>s.coins||o.hurt>=s.hp||['remove','trill'].includes(o.type)&&!s.deck.some(c=>G.eligible(s,o.type,c))
 return `<button class="offer" data-do="take" data-index="${i}" ${disabled?'disabled':''}>${pic('music'+id)}<b>${o.sold?'已售出':o.price?o.price+' 金幣':o.hurt?'消耗 '+o.hurt+' 生命':o.type==='card'?'加入牌組':o.type==='relic'?'獲得遺物':'選擇'}</b><strong>${title}</strong><span>${body}</span></button>`
 }).join('')}</div>`,action('deck','查看牌組')+action('skip',skip,phase==='shop'?'gold':'basic'),'wide')
}
function drawPanel(){
 let html=''
 const phase=popup||s.phase
 switch(phase){
 case 'help':html=guide();break
 case 'daily':html=challengePanel();break
 case 'map':html=scoreMap();break
 case 'info':html=details();break
 case 'choose':html=faces();break
 case 'draw':case 'discard':case 'deck':case 'target':html=cardList();break
 case 'loot':case 'event':case 'shop':case 'rest':html=offers();break
 case 'xp':html=box('MASTERY　·　樂感成長','累積樂感　'+profile.xp,`<p>每次獲勝立即記入樂感，已解鎖的能力從下一次冒險生效。</p><div class="rules">${G.xpLevels.map(([v,n,d])=>row((profile.xp>=v?'✓ ':v+' · ')+n,d)).join('')}</div>`,action('close','返回'));break
 case 'settings':html=box('CHORD SAGA　·　和弦戰紀','設定',`<div class="setlist">
  ${action('audio','聲音　'+(profile.sound?'開':'關'))}${action('motion','動態效果　'+(profile.motion?'開':'關'))}
  ${action('help','遊戲指南')}${action('xp','樂感成長　'+profile.xp)}
  ${action('daily','每日挑戰')}${action('share','複製試玩網址')}
  ${action('export','匯出存檔')}${action('import','匯入存檔')}<input type="file" accept=".json,application/json" hidden id="loadfile">
 </div><div class="mixers">${['volume','sfx'].map((k,i)=>`<label>${i?'音效':'配樂'}<input type="range" min="0" max="100" value="${Math.round((profile[k]??(i?.85:.74))*100)}" data-volume="${k}"><output>${Math.round((profile[k]??(i?.85:.74))*100)}</output></label>`).join('')}</div><p>旅程編號　${s.seed}　·　最高傷害　${profile.best}</p>`,action('new','重新開始')+action('close','繼續','gold'));break
 case 'won':case 'lost':{
   const won=phase==='won'
   html=box(won?'FINALE　·　終章':'DA CAPO　·　再起',won?'始源總譜重現':'樂聲漸息',`<p>${won?'火之祭壇上，月琴與古鍵琴合奏出最後的終止式。樂律界再次聽見了自己的聲音。':'你的樂句止於'+G.movements[s.act]+'。失去的牌會隨風散去，學會的旋律仍在。'}</p><div class="summary">${s.daily?row('每日挑戰',dateLabel(s.daily)+(profile.dailyBest?.[s.daily]?' · 最佳 '+profile.dailyBest[s.daily]+' 回合':'')):''}${row('樂譜碎片',s.fragments+' / 4')}${row('擊破敵人',s.wins+' 場　·　'+s.totalTurns+' 回合')}${row('最高傷害',s.highest)}${row('本次樂感','+'+s.earned+'　·　累積 '+profile.xp)}</div>`,action('xp','查看成長')+action('daily',s.daily?'重試挑戰':'每日挑戰')+action('new','再啟旅程','gold'));break
 }
 }
 panel.innerHTML=html?`<div class="veil">${html}</div>`:''
 root.inert=!!html||locked
 musicScene()
}


function dismissToast(){
 clearTimeout(toastTimer)
 $('#popup').className=''
}
function show(id){
 dismissToast()
 returnTo=popup && ['settings','info'].includes(popup)?popup:''
 popup=id
 $('#tooltip').className=''
 drawPanel()
}
function close(){
 if(popup==='daily')clearChallengeHash()
 popup=returnTo;returnTo=''
 drawPanel()
}
function audio(){Music.enable(profile.sound,s.act,s.face)}
function chooseCard(id) {
 dismissToast()
 const b=s.b
 if(!b.selected.includes(id) && b.selected.length>=4) {toast('樂句已滿，點選已選牌即可撤回');return}
 G.select(s,id)
 if(b.selected.includes(id))Music.chord(G.card(s,id).r)
 render(false)
}
function finishTurn(p){
 if(p)profile.best=Math.max(profile.best,p.hit)
 if(s.phase==='loot'||s.phase==='won'){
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
 if(!p.valid){suggest();toast('已選好推薦牌，按「演奏」出牌');return}
 locked=true;root.inert=true
 const cards=b.selected.map(id=>G.card(s,id))
 try{
   Music.play(cards,p)
   const ordered=Music.arrange(cards,p)
   if(profile.motion){
     for(const card of ordered){
       $('.card[data-id="'+card.id+'"]')?.classList.add('sounding')
       await new Promise(resolve=>setTimeout(resolve,148))
     }
   }
   const text=[p.hand==='散牌'?'':p.hand,p.cadence].filter(Boolean).join(' · ')
   $('#flourish').textContent=text
   Music.fx('cast')
   await BattleFX.cast({...p,kill:p.hit>=b.hp,reduced:!profile.motion,onImpact(kind){
     Music.fx(kind)
     if(p.combo>1)Music.fx('combo')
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
   await BattleFX.enemy({...r,reduced:!profile.motion,onImpact(kind){
     Music.fx(kind)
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
 s.b.selected=G.suggest(s)
 Music.fx('swap')
 render(false)
}


function applyReward(index,id){
 const shop=s.phase==='shop',healing=s.choices[index]?.type==='heal'
 if(!G.take(s,index,id)){toast('無法選擇此項目');return}
 popup=returnTo=''
 Music.fx(healing?'heal':shop?'coin':'combo')
 render()
 if(shop&&index>=0)toast('已購得，還剩 '+s.coins+' 金幣')
}
function exportFile(){
 const url=URL.createObjectURL(new Blob([JSON.stringify({s,profile})],{type:'application/json'}))
 const a=document.createElement('a');a.download='Chord-SAGA-'+s.seed+'.json';a.href=url;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function importFile(f){
 if(!f)return
 try {
   if(f.size>100000)throw Error()
   const raw=await f.text(), data=JSON.parse(raw)
   const t=data.s,z=data.profile
   if(/[<>"&]/.test(JSON.stringify(data).replace(/"/g,''))||raw.includes('\\"')||raw.includes('\\u'))throw Error()
   if(!['battle','reaction','won','lost','event','shop','map','rest','loot'].includes(t.phase)||!t.b||!Array.isArray(t.deck)||t.deck.length>50||!t.deck.every(c=>Number.isInteger(c.id)&&G.catalog[c.r]&&G.suits[c.s])||!G.faces[t.face]||!G.movements[t.act]||!Number.isFinite(z.xp)||!Array.isArray(t.route)||!Array.isArray(t.relics)||!t.relics.every(k=>G.relics[k]))throw Error()
   G.restore(t)
   G.preview(t)
   if(t.phase==='reaction'&&G.responses(t).length!==2)throw Error()
   if(t.daily!==undefined && (!Number.isInteger(t.daily)||t.daily!==t.seed||t.daily<20000101||t.daily>20991231))throw Error()
   if(z.dailyBest!==undefined && (!z.dailyBest||typeof z.dailyBest!=='object'||Array.isArray(z.dailyBest)||!Object.entries(z.dailyBest).every(([d,v])=>/^20[0-9]{6}$/.test(d)&&Number.isInteger(v)&&v>0)))throw Error()
   if(!confirm('匯入後將取代目前的旅程，並保留兩份存檔中較高的累積樂感。'))return
   const previous=s,oldProfile=profile
   try {
     s=t;z.xp=Math.max(z.xp,profile.xp)
     for(const [day,turns] of Object.entries(profile.dailyBest||{})){
       z.dailyBest??={}
       z.dailyBest[day]=Math.min(z.dailyBest[day]||Infinity,turns)
     }
     profile=z;popup=returnTo='';render();audio()
   } catch {s=previous;profile=oldProfile;popup='settings';render();throw Error()}
   toast('存檔已載入')
 } catch{toast('無法讀取這份存檔，請選擇遊戲匯出的 JSON 檔。')}
}
function doAction(act,el){
 if(locked)return
 dismissToast()
 const d=el?.dataset||{},id=Number(d.id),i=Number(d.index)
 $('#tooltip').className=''
 audio()
 switch(act){
 case 'card':chooseCard(id);break
 case 'clear':s.b.selected=[];render(false);break
 case 'swap':
   if(G.exchange(s)){Music.fx('swap');render(false);toast('已換牌，本回合仍可演奏')}
   else toast(s.b.swap?'先選擇要換掉的牌':'本回合的換牌次數已用完')
   break
 case 'play':play();break
 case 'suggest':suggest();break
 case 'respond':respond(d.rid);break
 case 'audio':profile.sound=!profile.sound;audio();if(profile.sound)Music.chord(1);render();break
 case 'motion':profile.motion=!profile.motion;render();break
 case 'export':exportFile();break
 case 'import':$('#loadfile').click();break
 case 'close':close();break
 case 'tab':guideTab=i;drawPanel();break
 case 'normal':case 'hard':hard=act==='hard';drawPanel();break
 case 'daily':challengeDay=s.daily||today();show('daily');break
 case 'today':challengeDay=today();clearChallengeHash();drawPanel();break
 case 'daily-start':
   s=G.fresh(challengeDay,challengeDay%3,0,false,false)
   s.daily=challengeDay
   popup=returnTo='';quickReset=hard=false;clearChallengeHash();audio();Music.chord(1);render()
   toast('每日挑戰 · '+G.faces[s.face][0]);break
 case 'daily-link':copyLink(true);break
 case 'share':copyLink();break
 case 'new':hard=!!s.hard;quickReset=true;show('choose');break
 case 'choose':hard=!!s.hard;quickReset=false;show('choose');break
 case 'face':
   clearChallengeHash()
   s=quickReset?G.fresh(Date.now(),i,profile.xp,false,hard):G.fresh(s.seed,i,s.xp,s.guide,hard)
   popup=returnTo='';quickReset=false;audio();Music.chord(1);render();toast(G.faces[i][0]+' · '+G.faces[i][1]);break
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
 case 'map':case 'help':case 'settings':case 'draw':case 'discard':case 'info':case 'deck':case 'xp':show(act);break
 }
}
let suppressUntil=0
document.addEventListener('click',e=>{
 if(performance.now()<suppressUntil)return
 const el=e.target.closest('button[data-do]')
 if(el&&!el.disabled)doAction(el.dataset.do,el)
 else if(e.target.classList.contains('veil')&&popup)close()
})
document.addEventListener('input',e=>{
 const k=e.target.dataset.volume
 if(!['volume','sfx'].includes(k))return
 profile[k]=Number(e.target.value)/100
 e.target.nextElementSibling.value=e.target.value
 audio();musicScene();save()
})
document.addEventListener('change',e=>{if(e.target.id==='loadfile')importFile(e.target.files[0])})
document.addEventListener('keydown',e=>{
 if(locked||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return
 if(e.key==='Escape') {
   if(popup)close()
   else if(s.phase==='battle')doAction('clear')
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
 }else if(e.key.toLowerCase()==='r')doAction('swap')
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
})()

