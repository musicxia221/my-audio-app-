/* Five instruments · illustrated reference sheets and the score reader. */
const Sheets=(({G,C,J,icon,box,row,action,pic})=>{
 function starter(index){
   const m=C.masters[index],sorted=m.deck.map(([r,s],i)=>({r,s,accent:i===m.deck.length-1})).sort((a,b)=>a.r-b.r||a.s-b.s)
   const chips=sorted.map(({r,s,accent})=>`<button data-do="audition" data-index="${r}" aria-label="試聽 ${G.ranks[r]}${G.suits[s]} ${Folio.label(0,r)}" class="${accent?'foil':''}"><b>${G.ranks[r]}<i class="suit-${s}">${G.suits[s]}︎</i></b><small>${Folio.label(0,r)}</small></button>`).join('')
   return box('起始牌組　·　16 張',m.name+' · '+m.style,`<p>${m.tip}</p>
    <div class="samples">${chips}</div><p class="microcopy">點牌試聽第一章的和弦　·　每次抽 6 張，最多彈 4 張</p>
    <div class="rules">${row('金邊 · '+m.special,m.rule)}${row('終奏 · '+m.finale,'累積 40 共鳴後可發動。'+m.effect)}</div>`,action('close','回到選角','gold'),'starter4')
 }
 function details(s){
   const role=C.who(s),b=s.b
   const items=s.relics.map(k=>row(...G.relicInfo(s,k))).join('')
   return box('音樂家　·　'+role.instrument,role.name+' · '+role.style,
    `<p>生命 ${s.hp} / ${s.max}　·　金幣 ${s.coins}　·　樂譜碎片 ${s.fragments} / 4</p>
    <div class="rules">
    ${row('出牌訣竅',role.skill+' '+role.tip)}
    ${row('金邊 · '+role.special,role.rule)}
    ${row(role.finale,'40 共鳴發動。'+role.effect)}
    ${row('共鳴 '+b.res+' / 100','同句的牌型 +6、終止式 +8、每張方塊 +4。戰後每剩 20 變成 2 金幣，剩 50 會強化第一張獎勵牌。')}
    ${row('山野合鳴',J.noteCount(s)+' / 3 個音符，集滿後本章每戰首回合護盾 +4。'+(s.field.done.includes('tune')?'試音臺已喚醒，每戰初始共鳴 +12。':'解開試音臺可獲初始共鳴。'))}
    ${row('遺物 '+s.relics.length+' / 4',items?'本局獲得的效果持續到旅程結束。':'勝利或商店可取得遺物。')}
    ${items}${b.log?row('上一樂句',b.log):''}</div>`,
    action('deck','我的牌組')+action('wardrobe','行旅造型')+action('journal','旅程樂譜','gold'),'musician')
 }
 function guide(tab){
   const pages=[
    row('四拍一句','點選 1 至 4 張，再按演奏。先看敵人這回合要做什麼，再決定攻擊或留牌。未出的牌留在手上。有選牌時按「試聽」，不消耗回合。每場有 1 次靈感選牌。原奏可換牌 2 次，狂想可換牌 1 次。')+
    row('看懂牌面','下方劍與盾是本張攻擊和護盾。金邊為角色專屬牌，長按或滑鼠停留能看到效果。右上角顯示和弦級數。')+
    row('終止式','5 或 Q 搭 A 或 8，追加 7 攻、5 盾。搭 6 或 K，追加 5 攻，可打斷重擊。兩者都有時，遇重擊會先打斷。只有 5 或 Q 時加 3 盾。')+
    row('防守與反擊','防守再擋 4 點並加 6 共鳴。反擊先承受傷害，活下來才能還手。打斷重擊或遇到修復，選追擊可阻止回復，調息可補血與共鳴。')+
    row('連奏與終奏','連續打出牌型或終止式追加 2、4、6 攻，散牌且無終止式會中斷。共鳴滿 40 可按終奏，再按可撤回。點角色看各自效果。')+
    row('守關與領主','同章守關獸和領主有相同弱點。命中守關獸弱點追加 6 攻、2 盾。領主追加 10 攻、4 盾，半血後領主基礎攻擊 +4。'),
    row('牌型加成','可和終止式、音樂家的招式同時生效。只計最高牌型。')+
    row('同點數','對子 +5，兩對 +13，三條 +17，四條 +35。')+
    row('四張連號','順子 +14，順序不限。A 可接 2 或 K，例如 A234、JQKA。李斯特的連擊另看點選順序，A 為 1。')+
    row('四張同花','同花 +18，同花順 +40。')+
    row('花色','♠ 攻擊 +2，♥ 護盾 +2，♦ 共鳴 +4，♣ 攻擊與護盾各 +1。已計入牌面。')+
    row('建構牌組','戰後可挑新牌、改牌或拿遺物，也可以略過拿 6 金幣。每張牌可調音兩次，全副牌至多 3 張顫音、4 件遺物。'),
    G.catalog.slice(1).map(([name,degree,,hit,block,,info],i)=>row(G.ranks[i+1]+' · '+degree+' '+name,'基礎攻擊 '+hit+'、護盾 '+block+'。'+(i===7?info.replace('3 點','2 點'):info)+'。')).join(''),
    row('手牌','點擊或上滑選牌，下滑或再點一次撤回。可點牌堆看剩餘的牌。手機長按看詳情。')+
    row('快捷鍵','1–6 選牌，空白鍵演奏，S 取得靈感，P 試聽，R 換牌，F 終奏，Esc 清空或返回。敵方回合用 1、2 應對。')+
    row('旅程樂譜','按角色或戰後的「旅程樂譜」，選一小節開始聽，或將這局的實際出牌另存成兩個聲部的 MIDI。每張牌佔一拍。')+
    row('存檔','每步自動儲存在這台裝置。從設定匯出 JSON，能在其他裝置繼續。開新局前，演奏廳會為每位音樂家保留最佳戰績的樂譜。'),
    row('先到鳴音草','方向鍵、WASD、點地面或按住方向盤移動。在標有草葉的區域連走 2 至 4 步遇敵。點「帶路」會自動走到下一場。')+
    row('每章四戰','先贏兩場，再到鳴音草挑戰守關獸，最後前往山門打領主。前兩場可改挑戰精英換取強化牌。')+
    row('試音臺','每章有一段不同的音樂謎題。解開後，本章往後的戰鬥初始共鳴 +12。可重試也可略過。')+
    row('沿途整備','按 E 或點地標互動。營火、旅人各用一次，樂器行可重訪。散落音符每枚 +8 金幣，集滿三枚，本章每戰首回合 +4 盾。')+
    row('地圖與換裝','按 M 查看地圖，點地點帶路。點左上角角色可查看打法、換裝和回聽。旅人外觀不影響戰鬥數值。'),
    C.masters.map(m=>row(m.name+' · '+m.style,m.skill+' '+m.tip)).join('')
   ]
   return box('CHORD SAGA　·　樂律手冊','遊戲指南',`<div class="tabs">${['戰鬥','牌型','和弦','操作','探索','角色'].map((v,i)=>action('tab',v,i===tab?'active':'',`data-index="${i}"`)).join('')}</div><div class="rules">${pages[tab]}</div>`,action('close','返回','gold'),'rules4')
 }
 function puzzle(s,input){
   const [title,story,rule,count,data]=C.passages[s.act]
   const done=input.length===count,win=C.solved(s.act,input)
   const chips=data.map(([r,k],i)=>{
     const at=input.indexOf(i)
     return `<button data-do="tune-key" data-index="${i}" aria-pressed="${at>=0}">${at>=0?`<em>${at+1}</em>`:''}<b>${G.ranks[r]}<i class="suit-${k}">${G.suits[k]}︎</i></b><small>${Folio.label(s.act,r)}</small></button>`
   }).join('')
   return box('試音臺　·　'+G.keys[s.act]+' 大調',title,`<p>${story}</p><p class="puzzle-rule">${rule}</p><div class="samples puzzle">${chips}</div>
    <p class="verdict" aria-live="polite">${win?'正確！本章每戰初始共鳴 +12':done?'這組還不合拍。再點一次可撤回。':input.length+' / '+count+'　·　解開後本章每戰初始共鳴 +12'}</p>`,
   action('skip','稍後再來')+action('tune-reset','清空')+action('tune-commit',win?'收下共鳴':'確認合奏','gold',win?'':'disabled'),'tuning')
 }
 function staff(bar){
   // Engraved SVG keeps the clef, key signatures and rests independent of
   // device fonts. Show the chord roots of the played cards in input order.
   const lines=[0,1,2,3,4].map(i=>`<path d="M11 ${50+i*10}H491"/>`).join('')
   const clef=`<g class="engrave" transform="translate(36 80)">
     <path d="M-5 3C-14 -7 -1 -21 9 -11C20 -1 11 15 -2 14C-19 13 -25 -3 -15 -18C-10 -27 2 -33 5 -44C7 -50 6 -54 4 -56C-2 -51 -4 -43 -2 -32L6 16Q9 33 -4 32C-16 31 -14 21 -9 21C-2 21 -3 29 -9 28Q-4 34 1 29Q6 26 4 17L-4 -31C-7 -45 -3 -58 4 -62C17 -49 8 -33 -4 -22C-25 -4 -14 14 0 12C13 11 13 -7 3 -8Q-7 -9 -5 3Z"/>
     </g>`
   const sharps=[50,65,45].slice(0,[0,2,1,3][bar.act]).map((y,i)=>`<g transform="translate(${60+i*10} ${y})"><path class="sharp" d="M-2 -7V10M2 -10V7M-4 -1l8 -3M-4 5l8 -3"/></g>`).join('')
   const time='<text x="96" y="68" font-size="24" font-weight="bold">4</text><text x="96" y="88" font-size="24" font-weight="bold">4</text>'
   const notes=Array.from({length:4},(_,i)=>{
     const x=147+i*95,p=bar.notes[i]
     const open=`<g data-beat="${i}"><rect x="${x-38}" y="3" width="76" height="145" rx="5" class="beat-light"/>`
     if(!p)return open+`<path class="rest" transform="translate(${x} 70)" d="M-4 -16L5 -5L0 1L5 9Q-8 3 -2 16Q-14 4 -2 4L-5 0L1 -8Z"/></g>`
     const [r,suit]=p,degree=r-1+[0,1,-3,-2][bar.act],y=100-degree*5
     let bars=''
     for(let h=100;h<=y;h+=10)bars+=`<path d="M${x-12} ${h}h24"/>`
     for(let h=40;h>=y;h-=10)bars+=`<path d="M${x-12} ${h}h24"/>`
     return open+`${bars}<text x="${x}" y="21" font-size="19">${Folio.label(bar.act,r)}</text><ellipse transform="rotate(-22 ${x} ${y})" cx="${x}" cy="${y}" rx="7.1" ry="4.8"/><path class="stem" d="M${x+(y>=70?6:-6)} ${y}v${y>=70?-29:29}"/><text x="${x}" y="139" font-size="18">${G.ranks[r]} ${G.suits[suit]}︎</text></g>`
   }).join('')
   return `<svg class="scoreline" viewBox="0 0 502 151" role="img" aria-label="${bar.notes.map(([r])=>Folio.label(bar.act,r)).join('、')}">${lines}<path d="M11 50v40m476 0V50m4 0v40"/>${clef}${sharps}${time}${notes}</svg>`
 }
 function hall(records){
   const count=Object.values(records).filter(r=>r.wins===16).length
   const list=C.masters.map((hero,i)=>{
     const r=records[i]
     return `<button data-do="record" class="album" data-index="${i}" ${r?'':'disabled'}>
       ${pic(hero.id)}<span><strong>${hero.name}</strong><small>${hero.style}</small></span>
       <span>${r?`<strong>${r.wins===16?'全曲通關':r.wins+' / 16 戰'}</strong><small>${r.hard?'狂想':'原奏'} · ${r.score.length} 小節</small>`:'等待首勝'}</span>
       ${icon(r?'play':'lock')}</button>`
   }).join('')
   return box('演奏廳　·　通關 '+count+' / 5','五位音樂家的樂譜',
     `<p>每位音樂家打贏第一場就會留下樂譜。隨時回聽，或匯出 MIDI。</p>
      <div class="records">${list}</div><p class="microcopy">每人保留一份。優先記錄勝場較多的旅程，再按狂想難度、較少回合排序。存於本機，匯出存檔可一併帶走。</p>`,
     action('close','返回','gold'),'hall')
 }
 function journal(s,i,playing){
   if(!s.score.length)return box('FOLIO　·　旅程樂譜','第一張空白譜紙','<p>演奏第一手牌後，這裡就會記下每小節的和弦。每次演奏都能回聽，也能匯出 MIDI。</p>',action('close','返回','gold'))
   const bar=s.score[i],m=C.who(s)
   const controls=`<div class="folio-nav">${action('rewind','首句')}${action('back-bar','上一句','basic',i?'':'disabled')}${action('listen',icon(playing?'pause':'play')+(playing?'暫停':'回聽'),'gold')}${action('next-bar','下一句','basic',i<s.score.length-1?'':'disabled')}${action('recent','本戰')}</div>`
   return box('旅程樂譜　·　'+m.name+'　·　'+Folio.bpm[s.maestro]+' BPM',G.movements[bar.act]+' · '+G.keys[bar.act]+' 大調',
    `<p class="microcopy">第 ${bar.battle+1} 戰　·　第 ${bar.turn} 回合　·　${[bar.title,bar.hand,bar.cadence].filter(Boolean).join('　')}</p>
     ${staff(bar)}
     <label class="timeline"><span>${i+1} / ${s.score.length} 小節</span><input type="range" aria-label="選擇小節" min="0" max="${s.score.length-1}" value="${i}" id="folio-position" ${s.score.length===1?'disabled':''}></label>
     ${controls}<p class="microcopy">譜上是每張牌的和弦根音。回聽從當前小節開始，匯出則包含整局的兩個聲部。</p>`,
    action('close','返回')+action('midi',icon('note')+' 匯出 MIDI','gold'),'folio4')
 }
 return {starter,details,guide,puzzle,hall,journal}
})
