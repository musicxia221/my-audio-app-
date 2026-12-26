/* Shared model editor and opening stage. Art, stats and field cels all read
   the same character selection. */
const Lobby=(()=>{
 'use strict'
 const J=Journey
 const skies=['#28574c','#954728','#3c6279']
 let ticker=0
 function edit(face,look,dir,icon){
   const opts=J.outfits.map((name,i)=>`<button data-do="outfit" data-index="${i}" aria-pressed="${i===look[0]}">${name}</button>`).join('')
   const swatches=J.dyes.map((name,i)=>`<button data-do="dye" data-index="${i}" aria-pressed="${i===look[1]}" aria-label="${name}" title="${name}" style="--dye:${Actors.dyes[i][3]}"><i></i></button>`).join('')
   return `<div class="look-edit">
     <button class="mannequin" data-do="turn-model" title="轉動人物" aria-label="轉動像素人物"><canvas class="paperdoll" width="40" height="48" data-dir="${dir}" data-role="${face}" data-model="${look.join(',')}"></canvas><span>${icon('turn')}</span></button>
     <div class="dressings"><div class="wardrobe" aria-label="服裝">${opts}</div><div class="swatches"><span>衣色</span>${swatches}<small>${J.dyes[look[1]]}</small></div></div>
   </div>`
 }
 function mount({face,look,dir,sound,hard,canResume,xp,icon,button,asset,root}){
   const role=J.roles[face]
   const faces=J.roles.map((p,i)=>`<button class="mug role${i}" data-do="face" data-index="${i}" aria-label="${p.name}，${p.title}" aria-pressed="${i===face}" style="--sky:${skies[i]}">
     <span class="mug-pic"><img src="${asset(p.art)}" draggable="false" alt=""></span>
     <strong>${p.name}</strong><i>${icon('check')}</i></button>`).join('')
   const stat=(key,title,n)=>`<span><small>${icon(key)}${title}</small><b>${n}</b></span>`
   const divider='<i class="hairline"></i>'
   const bars=Array.from({length:4},(_,i)=>`<i class="fragment f${i}">${icon('star')}</i>`).join('')
   root.innerHTML=`<section class="lobby role${face}" aria-label="選擇角色與造型">
     <img class="overture" src="${asset('overture')}" fetchpriority="high" draggable="false" alt="">
     <div class="air">${Array.from({length:18},(_,i)=>`<i style="--x:${i*37%58}%;--y:${i*31%97}%;--d:${5+(i%7)}s;--del:${-i*1.81}s"></i>`).join('')}</div>
     <div class="panorama">
       <img class="hero-portrait" src="${asset(role.art)}" fetchpriority="high" alt="${role.title}${role.name}" draggable="false">
       <div class="role-caption">
         <div><h1>${role.name}</h1><b>${role.title}</b></div>
         <p>${role.voice}</p>
       </div>
     </div>
     <div class="masthead"><span class="logo">${icon('lyre')}<span>和弦戰紀<small>CHORD SAGA</small></span></span>
      <div class="menu-tools">${button('help','book','遊戲指南')}${button('audio',sound?'volume':'mute',sound?'關閉聲音':'開啟聲音')}${button('settings','gear','設定')}</div>
     </div>
     <section class="casting" aria-label="選角">
       ${bars}<h2>${divider}選擇尋音者${divider}</h2>
       <div class="face-rail">${faces}</div>
       <div class="traits" aria-live="polite">
         <div class="numbers">${stat('heart','生命',role.max+(xp>=80?8:0))}${stat('hit','基礎攻擊',role.power)}${stat('shield','基礎護盾',role.armor)}</div>
         <button class="role-skill" data-do="starter" aria-label="查看${role.name}的起始牌組與打法" title="查看起始牌組與打法"><span class="skill-seal">${icon(['duet','drum','wind'][face])}</span>
         <span><b>${role.style}</b><p>${role.skill}${role.bonus}</p></span>${icon('next')}</button>
       </div>
       <div class="outfit-line"><span>行旅造型</span>${divider}</div>
       ${edit(face,look,dir,icon)}
       <div class="difficulty"><span>難度</span><div><button data-do="normal" aria-pressed="${!hard}" title="適合初次冒險">原奏</button><button data-do="hard" aria-pressed="${hard}" title="敵方生命與傷害提高">狂想</button></div>
       <small>${hard?'敵人更強，回復減少':'適合初次冒險'}</small></div>
       <button data-do="start" class="depart">${icon('star')}<span>${canResume?'展開新旅程':'踏入回聲森林'}</span>${icon('arrow')}</button>
       <div class="minorlinks">${canResume?`<button data-do="resume">${icon('play')} 繼續上次旅程</button><i></i>`:''}<button data-do="daily">${icon('calendar')} 每日挑戰</button></div>
     </section>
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
