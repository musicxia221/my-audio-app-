/* Chord SAGA IV · 五聲協奏
 * Composer rules are pure forecasts. The engine commits one forecast per turn.
 * The three travelling musicians have independent outfits and no combat stats.
 */
const Concerto=(()=>{
 'use strict'
 const masters=[
  {id:'bach',name:'巴赫',latin:'J. S. BACH',instrument:'管風琴',style:'賦格對位',role:'模仿',color:'#87e8bd',max:77,avatar:0,
   intro:'把上一句的音，織進下一句。',
   skill:'同句重複的點數，或與上句相同的點數，每種追加 7 攻、2 盾。',
   tip:'先彈 3、5，再留下另一張 3、5 給下一句。同一句的兩張 3 也能生效。',
   special:'答題',rule:'再添一聲部，追加 7 攻、2 盾。',
   finale:'群聲賦格',effect:'追加 12 攻，每個模仿聲部再加 6 攻。',
   deck:[[2,3],[2,1],[3,3],[4,0],[5,2],[1,0],[1,3],[2,2],[3,1],[3,2],[4,1],[4,3],[5,3],[6,0],[6,2],[7,3]],
   draft:[[2,3],[3,1],[4,0],[5,2],[6,1],[7,3],[9,3]]},
  {id:'beethoven',name:'貝多芬',latin:'L. VAN BEETHOVEN',instrument:'交響樂團',style:'雷霆蓄勢',role:'反打',color:'#ffa079',max:82,avatar:1,
   intro:'先把雷聲攔下，再用黑桃轟出。',
   skill:'選防守蓄 1 層，完全格擋蓄 2 層，上限 3。打出黑桃釋放，每層追加 10 攻。',
   tip:'敵人重擊時多選紅心。蓄勢後，留一張黑桃等合適的回合出手。',
   special:'強奏',rule:'先蓄 1 層，再結算黑桃。',
   finale:'雷霆齊奏',effect:'追加 18 攻，並為下一句蓄滿 3 層。',
   deck:[[1,0],[2,0],[4,1],[5,0],[6,3],[3,1],[1,1],[1,3],[2,1],[3,0],[4,0],[4,2],[5,1],[1,2],[7,2],[9,0]],
   draft:[[1,0],[2,0],[5,1],[7,1],[9,0],[10,1],[13,1]]},
  {id:'liszt',name:'李斯特',latin:'F. LISZT',instrument:'三角鋼琴',style:'飛鍵連擊',role:'疾奏',color:'#dfafff',max:69,avatar:1,
   intro:'往上或往下，每接一鍵多打一擊。',
   skill:'按順序點選連號牌，連續上行或下行 2／3／4 張，追加 5／11／18 攻、3／6／8 盾。',
   tip:'3、4、5 和 5、4、3 都能連擊。先點 4、3、5 只連到兩張。保留中間的牌，下一句比較好接。',
   special:'華彩',rule:'本句連擊長度多算一鍵，上限 4。',
   finale:'流星華彩',effect:'每張牌追加 7 攻，連擊達三鍵再加 7 盾。',
   deck:[[3,1],[4,2],[5,1],[1,0],[8,2],[7,2],[1,2],[6,3],[2,1],[3,2],[4,3],[5,0],[6,1],[7,1],[2,3],[10,2]],
   draft:[[3,2],[4,1],[5,3],[6,1],[7,2],[8,1],[9,2]]},
  {id:'chopin',name:'蕭邦',latin:'F. CHOPIN',instrument:'弱音鋼琴',style:'月影呼吸',role:'蓄放',color:'#a3caff',max:67,avatar:0,
   intro:'用兩張牌守夜，等月滿再傾瀉。',
   skill:'只彈 1–2 張，追加 6 攻、10 盾並蓄月。下次彈 3–4 張，消耗月光追加 20 攻。',
   tip:'敵人進攻時用兩張牌蓄月，敵人休整時用三至四張收尾。連續短奏只能存一輪月光。',
   special:'夜曲',rule:'本句結束時保有月光。',
   finale:'滿月夜曲',effect:'追加 17 攻、回復 4，並留下月光。',
   deck:[[1,0],[3,0],[5,1],[6,2],[2,0],[4,3],[1,2],[2,3],[3,1],[4,0],[4,2],[5,2],[6,0],[7,3],[7,1],[8,0]],
   draft:[[1,0],[3,0],[5,3],[6,2],[8,0],[9,0],[12,0]]},
  {id:'debussy',name:'德布西',latin:'C. DEBUSSY',instrument:'豎琴與弦樂',style:'四色潮汐',role:'集色',color:'#73e3ed',max:75,avatar:2,
   intro:'把缺的花色留到潮水漲起。',
   skill:'跨回合收集花色，每種新花色加 1 盾。湊齊四色時追加 13 攻，再重新收集。',
   tip:'本句先出紅心和梅花，下一句補黑桃和方塊也能發動潮汐。預留稀有花色給下一波。',
   special:'虹光',rule:'自動補入一種缺少的花色。',
   finale:'湧浪交響',effect:'追加 14 攻、12 盾，並補齊缺色觸發潮汐。',
   deck:[[1,0],[2,3],[4,1],[5,2],[3,2],[6,0],[1,3],[2,0],[3,0],[3,3],[4,2],[5,1],[6,2],[7,3],[7,0],[4,0]],
   draft:[[1,3],[2,0],[4,1],[5,2],[7,0],[9,3],[11,2]]}
 ]
 const guardians=[
  ['stag','銜鈴靈鹿',[1,2,1,0],['啜露','鳴鈴','鹿角交鳴']],
  ['mammoth','鎮山石象',[2,1,0,2],['凝岩','踏歌','崩山巨響']],
  ['turtle','潮汐玄龜',[1,0,2,2],['海息','迴瀾','玄甲潮汐']],
  ['sunbird','焚弦金烏',[2,1,2,1],['返照','火羽','焚天裂弦']]
 ]
 const passages=[
  ['森林的回聲','沿河找回兩聲同音。林中的鹿，會替你把它們送進鐘樓。','選兩張點數相同的牌。',2,[[1,2],[3,1],[5,0],[6,3],[3,3],[4,0]]],
  ['石柱的音階','石筍由低到高排列。每踏上一級，都有另一座山峰加入合奏。','依次選三張上行連號。例如 2、3、4。',3,[[5,3],[2,2],[7,0],[4,1],[1,1],[3,0]]],
  ['洱海的歸舟','岸上的燈在等一個回答。先聽屬七和弦，再讓它回到主音。','先選 5 或 Q，再選 A 或 8。',2,[[8,1],[3,0],[6,2],[12,3],[4,2],[2,1]]],
  ['火中的四色','四條熔金般的弦各自爭鳴。讓它們同聲奏出，祭壇才會安靜下來。','用四種花色，同時打出 5 和 6。',4,[[5,1],[1,2],[4,1],[6,0],[2,0],[3,3]]]
 ]
 const endings=[
  '鹿鈴逐漸遠去。你在夜梟的巢裡拾到一頁總譜，紙上的音符像石林的峰頂一樣參差。',
  '鼓皮裂開，第二頁總譜從石縫中滑出。你把紙貼近耳邊，聽見遠處的船槳劃過湖面。',
  '青龍鬆開爪中的月亮。第三頁總譜浮出水面，最後一行被火燻黑了。',
  '四頁殘譜在火中接合。最後一行原來是空的。你一路打出的樂句，恰好補上了它。'
 ]
 const bonus={散牌:0,對子:5,兩對:13,三條:17,順子:14,同花:18,四條:35,同花順:40}
 const cost=40
 const enabled=s=>Number.isInteger(s?.maestro)&&!!masters[s.maestro]
 const who=s=>masters[s.maestro]
 const suitMask=cards=>cards.reduce((m,c)=>m|(1<<c.s),0)
 const bitCount=n=>(n&1)+((n>>1)&1)+((n>>2)&1)+((n>>3)&1)
 function solved(act,input){
   const q=passages[act]
   if(!q||!Array.isArray(input)||input.length!==q[3]||new Set(input).size!==input.length||input.some(i=>!Number.isInteger(i)||!q[4][i]))return false
   const rows=input.map(i=>q[4][i]),rs=rows.map(p=>p[0])
   if(act===0)return rs[0]===rs[1]
   if(act===1)return rs[0]+1===rs[1]&&rs[1]+1===rs[2]
   if(act===2)return [5,12].includes(rs[0])&&[1,8].includes(rs[1])
   return new Set(rows.map(r=>r[1])).size===4&&rs.includes(5)&&rs.includes(6)
 }
 // A scalar run must hold its direction. A turn at 4 in 3,4,3 has length two.
 function chain(rs){
   if(!rs.length)return 0
   let n=1,longest=1,prev=0
   for(let i=1;i<rs.length;i++){
     const delta=rs[i]-rs[i-1]
     n=Math.abs(delta)===1?(prev===delta?n+1:2):1
     prev=delta
     longest=Math.max(n,longest)
   }
   return longest
 }
 function meter(s){
   const b=s.b
   switch(s.maestro){
     case 0:return b.memory?.length?'模仿 '+b.memory.map(r=>['','A','2','3','4','5','6','7','8','9','10','J','Q','K'][r]).join(' · '):'先出同點數'
     case 1:return '蓄勢 '+(b.charge||0)+'/3'+(b.charge?'　♠ 釋放':'　防守蓄力')
     case 2:return '依序點選連號 ↑ ↓'
     case 3:return b.moon?'月滿　出 3–4 張':'蓄月　出 1–2 張'
     case 4:return '缺 '+['♥','♠','♦','♣'].filter((_,i)=>!(b.colors&(1<<i))).join(' ')
   }
 }
 const weakLabels=['點數重複','護盾 ≥ 12','至多 3 張','至少 3 色']
 function weak(s,cards,block){
   return [new Set(cards.map(c=>c.r)).size<cards.length,block>=12,cards.length<=3,bitCount(suitMask(cards))>=3][s.act]
 }
 function effect(s,cards,baseBlock){
   const b=s.b,rs=cards.map(c=>c.r),kinds=suitMask(cards),n=cards.length
   const accent=cards.some(c=>c.accent),finale=!!(n&&b.finale&&b.res>=cost)
   const next={},m=who(s)
   const e={next,accent,finale,hit:0,block:0,heal:0,voices:0,title:'',crack:false}
   if(!n)return e
   if(s.maestro===0){
     const memory=new Set(b.memory)
     next.memory=[...new Set(rs)]
     e.voices=next.memory.filter(r=>memory.has(r)||rs.indexOf(r)!==rs.lastIndexOf(r)).length+Number(accent)
     if(e.voices)e.title='模仿 ×'+e.voices
     e.hit=e.voices*7;e.block=e.voices*2
     if(finale)e.hit+=12+e.voices*6
   }else if(s.maestro===1){
     const stored=Math.min(3,b.charge+Number(accent))
     e.voices=(kinds&2)?stored:0
     next.charge=finale?3:stored-e.voices
     if(e.voices)e.title='雷擊 ×'+e.voices
     else if(accent)e.title='蓄勢 +1'
     e.hit=e.voices*10+(finale?18:0)
   }else if(s.maestro===2){
     const count=Math.min(4,chain(rs)+Number(accent))
     if(count>=2){e.title=count+' 鍵連擊';e.voices=count}
     e.hit=[0,0,5,11,18][count]+(finale?n*7:0)
     e.block=[0,0,3,6,8][count]
     if(finale&&count>=3)e.block+=7
   }else if(s.maestro===3){
     if(n<3){e.hit=6;e.block=10;e.title='蓄月';e.voices=1}
     else if(b.moon){e.hit=20;e.title='月華';e.voices=2}
     next.moon=n<3||accent||finale
     if(finale){e.hit+=17;e.heal+=4}
   }else{
     let colors=b.colors|kinds
     if(accent&&colors!==15)colors|=[1,2,4,8].find(bit=>!(colors&bit))
     if(finale)colors=15
     e.voices=bitCount(colors)-bitCount(b.colors)
     e.block=e.voices+(finale?12:0)
     next.colors=colors===15?0:colors
     if(colors===15){e.hit=13;e.title='四色潮汐'}
     else if(e.voices)e.title='集色 +'+e.voices
     if(finale)e.hit+=14
   }
   if(finale)e.title=m.finale
   if((b.guardian||b.type==='boss')&&weak(s,cards,baseBlock+e.block)){
     e.hit+=b.guardian?6:10;e.block+=b.guardian?2:4;e.crack=true
   }
   return e
 }
 // The forecast carries the entire next state, but only an actual performance
 // consumes resonance, updates the instrument and commits a bar to the journal.
 function commit(s,cards,p){
   const b=s.b
   if(p.finale) b.res-=cost
   b.finale=false
   Object.assign(b,p.next)
   s.score.push({act:s.act,battle:s.wins,turn:b.turn,notes:cards.map(c=>[c.r,c.s]),hit:p.hit,hand:p.hand,cadence:p.cadence,finale:p.finale,title:p.title})
   if(s.score.length>384)s.score.shift()
 }
 return {masters,guardians,passages,endings,bonus,cost,enabled,who,solved,chain,meter,weakLabels,effect,commit}
})()
if(typeof module!=='undefined')module.exports=Concerto
