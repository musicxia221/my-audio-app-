/* Composer portraits are static artwork. Only the original traveler's
 * wardrobe preview uses animated walking cels. */
const Lobby=(()=>{
 'use strict'
 const J=Journey
 let ticker=0
 function edit(face,look,dir,icon){
   const opts=J.outfits.map((name,i)=>`<button data-do="outfit" data-index="${i}" aria-pressed="${i===look[0]}">${name}</button>`).join('')
   const swatches=J.dyes.map((name,i)=>`<button data-do="dye" data-index="${i}" aria-pressed="${i===look[1]}" aria-label="${name}" title="${name}" style="--dye:${Actors.dyes[i][3]}"><i></i></button>`).join('')
   return `<div class="look-edit">
     <button class="mannequin" data-do="turn-model" title="轉動人物" aria-label="轉動像素人物"><canvas class="paperdoll" width="40" height="48" data-dir="${dir}" data-role="${face}" data-model="${look.join(',')}"></canvas><span>${icon('turn')}</span></button>
     <div class="dressings"><div class="wardrobe" aria-label="服裝">${opts}</div><div class="swatches"><span>衣色</span>${swatches}<small>${J.dyes[look[1]]}</small></div></div>
   </div>`
 }
 function mount({face,maestro,look,sound,hard,canResume,xp,icon,button,asset,root}){
   const role=J.roles[face],m=Concerto.masters[maestro]
   const faces=Concerto.masters.map((p,i)=>`<button class="composer" data-do="maestro" data-index="${i}" aria-label="${p.name}，${p.style}" aria-pressed="${i===maestro}" style="--gem:${p.color}">
     <span><img src="${asset(p.id)}" draggable="false" alt=""></span>
     <strong>${p.name}</strong><i>${icon('check')}</i></button>`).join('')
   const divider='<i class="hairline"></i>'
   const sigil=icon(['duet','bolt','wind','moon','lyre'][maestro])
   root.innerHTML=`<section class="theatre" aria-label="選擇音樂家與行旅造型" style="--gem:${m.color}">
    <div class="cover"><img src="${asset(m.id)}" fetchpriority="high" draggable="false" alt="${m.name}肖像"></div>
    <div class="portrait-title">
      <small>${m.latin}</small>
      <div><h1>${m.name}</h1><b>${m.role}</b></div>
      <p>${m.intro}</p>
    </div>
    <div class="masthead">
      <span class="logo">${icon('lyre')}<span>和弦戰紀<small>CHORD SAGA</small></span></span>
      <div class="menu-tools">${button('help','book','遊戲指南')}${button('audio',sound?'volume':'mute',sound?'關閉聲音':'開啟聲音')}${button('settings','gear','設定')}</div>
    </div>
    <div class="casting4">
      <h2>${divider}選擇音樂家${divider}</h2>
      <div class="panel5">${faces}</div>
      <div class="master-stats">
       <b>${icon('heart')} 生命 <strong>${m.max+(xp>=80?8:0)}</strong></b>
       <span>${icon('note')} ${m.instrument}</span>
       <button data-do="starter" aria-label="查看${m.name}的起始牌組與打法">${icon('cards')} ${m.deck.length} 張牌組 ${icon('next')}</button>
      </div>
      <button data-do="starter" class="power-card" aria-live="polite">
        <span class="power-disc">${sigil}</span>
        <span><b>${m.style}</b><small>${m.skill}</small></span>${icon('next')}
      </button>
      <div class="prepared">
       <button data-do="wardrobe" aria-label="選擇行旅造型">
        <canvas class="paperdoll" width="40" height="48" data-dir="down" data-role="${face}" data-model="${look.join(',')}"></canvas>
        <span><small>行旅造型</small><strong>${role.name} · ${J.outfits[look[0]]}</strong></span>${icon('next')}
       </button>
       <div class="level4" aria-label="選擇難度"><span>難度</span>
        <button data-do="normal" aria-pressed="${!hard}" title="原奏難度">原奏</button>
        <button data-do="hard" aria-pressed="${hard}" title="敵人更強，每戰可換牌一次，擊敗領主回復 5">狂想</button>
       </div>
      </div>
      <button data-do="start" class="depart">${icon('star')}<span>${canResume?'展開新旅程':'踏入回聲森林'}</span>${icon('arrow')}</button>
      <div class="minorlinks">${canResume?`<button data-do="resume">${icon('play')} 繼續旅程</button><i></i>`:''}<button data-do="daily">${icon('calendar')} 每日挑戰</button><i></i><button data-do="hall">${icon('note')} 演奏廳</button></div>
    </div>
   </section>`
 }
 function animate(motion){
   clearInterval(ticker)
   const targets=Array.from(document.querySelectorAll('canvas.paperdoll'))
   let pose=0
   const paint=()=>{
     for(const cv of targets){
       const g=cv.getContext('2d')
       g.clearRect(0,0,40,48)
       g.drawImage(Actors.body(+cv.dataset.role,cv.dataset.model.split(',').map(Number),cv.dataset.dir,pose%4,pose%26===22),0,0)
     }
     pose++
   }
   if(targets.length){paint();if(motion)ticker=setInterval(paint,198)}
 }
 return {mount,animate,edit}
})()
