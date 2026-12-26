/* Chord Saga · deterministic game rules, shared by the browser and the tests. */
const Saga = (() => {
  'use strict'
  const world=typeof Journey==='undefined'?require('./journey.js'):Journey
  const C=typeof Concerto==='undefined'?require('./concerto.js'):Concerto
  const modern=C.enabled
  const roles=world.roles
  const suits = ['♥','♠','♦','♣']
  const ranks = ['','A','2','3','4','5','6','7','8','9','10','J','Q','K']
  const movements = ['回聲森林','石林迴響','洱海月夜','火之祭壇']
  const numerals = '一二三四'
  const keys = ['C','D','G','A']
  const faces = [
    ['巴哈之魂','複調對位','每組同點數牌額外奏響其中最強的一張。','羽管鍵琴撥子','戰鬥開始時獲得 10 共鳴。',3],
    ['貝多芬之魂','命運動機','四張滿奏時，額外造成 7 點傷害。','銅製音叉','每場戰鬥的第一個樂句多造成 8 點傷害。',2],
    ['山野樂師','山歌對唱','每回合每使用一種花色，獲得 2 點護盾。','彝家月琴','每張 vi 級牌多造成 5 點傷害。',4]
  ]
  const relics = {
    clay:['建水紫陶笛','每打出一張 I 級牌，反擊 3 點。',5],
    beat:['律動偶','打滿四張牌，額外造成 6 點傷害。',7],
    star:['星砂沙漏','換牌後，本回合額外造成 8 點傷害。',8],
    rose:['玫瑰里拉琴','每打出一張紅心牌，回復 1 點生命。',0],
    bow:['金弦琴弓','每次觸發終止式，額外造成 6 點傷害。',1],
    bell:['山谷銅號','對子、兩對、三條和四條多造成 6 點傷害。',2],
    flute:['雙生竹笛','每回合第一張梅花牌獲得 5 點護盾。',5],
    drum:['鳴雷鼓','每張黑桃牌額外造成 2 點傷害。',7],
    gold:['金色變奏','每張方塊牌額外造成 3 點傷害。',6],
    moon:['月白琴鍵','戰鬥勝利時回復 7 點生命。',3]
  }
  const concertRelics={
    ...relics,
    rose:['玫瑰里拉琴','每句有紅心牌，回復 1 點生命。',0],
    flute:['雙生竹笛','每句有梅花牌，獲得 3 點護盾。',5],
    moon:['月白琴鍵','每場勝利回復 3 點生命。',3],
    hush:['竹影弱音器','只出一或兩張牌，額外造成 9 點傷害。',3],
    tone:['琉璃音杯','本句打出三種以上花色，獲得 5 共鳴。',8],
    reed:['白銀簧片','用三張以上依序連號的牌，護盾 +4。',6]
  }
  const relicInfo=(s,key)=>(modern(s)?concertRelics:relics)[key]
  // name, degree, art, damage, block, beats, printed rule
  const catalog = [
    null,
    ['主音','I',0,0,6,1,'與 5 或 Q 合奏，追加攻擊和護盾'],
    ['二聲部','ii',3,4,4,1,'攻守兼備'],
    ['竹笛迴音','iii',5,6,2,1,'攻守兼備'],
    ['漸強','IV',2,4,0,1,'打滿四張，傷害 +4'],
    ['屬七和弦','V⁷',1,8,0,1,'配 A 或 8 攻守兼備，配 6 或 K 打斷重擊'],
    ['月琴撥弦','vi',4,6,3,1,'與 5 或 Q 合奏，打斷重擊'],
    ['賦格模仿','vii°',6,7,2,1,'與對子或更強牌型合奏，傷害 +7'],
    ['詠嘆調','I',0,0,8,1,'回復 3 點生命，可與 5 或 Q 合奏'],
    ['雙音練習','ii',3,7,7,1,'攻守兼備'],
    ['雷鼓齊鳴','iii',7,15,0,1,'強力打擊'],
    ['號角變奏','IV',2,7,4,1,'打滿四張，傷害 +4'],
    ['女王華彩','V⁷',1,12,3,1,'配 A 或 8 攻守兼備，配 6 或 K 打斷重擊'],
    ['王者慢板','vi',8,11,6,1,'與 5 或 Q 合奏，打斷重擊']
  ]
  const combos = {散牌:0,對子:8,兩對:18,三條:24,順子:22,同花:26,四條:48,同花順:56}
  const bosses = [['owl','逆調夜梟'],['golem','石鼓守衛'],['dragon','吞月青龍'],['flame','噪音領主']]
  const foes = [['metronome','噬音靈狐'],['ghost','留聲幽靈'],['conductor','無聲指揮家'],['owl','迷音夜梟'],['golem','失律石靈'],['dragon','深水琴龍']]
  const xpLevels = [[30,'竹笛精通','往後冒險的梅花牌多造成 1 點傷害'],[80,'旅者的氣息','往後冒險的生命上限增加 8 點'],[160,'金弦共振','往後冒險的每個樂句多獲得 2 點共鳴']]
  const next = s => ((s.rand = (Math.imul(1664525,s.rand) + 1013904223) >>> 0) / 4294967296)
  const pick = (s,a) => a[Math.floor(next(s)*a.length)]
  function shuffle(s,a) {
    const copy = a.slice()
    for (let i=copy.length-1;i>0;i--) {
      const j=Math.floor(next(s)*(i+1))
      ;[copy[i],copy[j]]=[copy[j],copy[i]]
    }
    return copy
  }
  const card = (s,id) => s.deck.find(c=>c.id===id)
  const has = (s,id) => s.relics.includes(id)
  const degree = c=>catalog[c.r][1]
  const name = c=>ranks[c.r]+suits[c.s]+' '+catalog[c.r][0]
  function make(s,r,suit) {return {id:++s.serial,r,s:suit,level:0,trill:false}}
  function add(s,r,suit) {const c=make(s,r,suit);s.deck.push(c);return c}
  // The classic rules stay available to old saves; play new runs on the field.
  const starters=[
    [[1,0],[3,3],[4,2],[5,1],[6,0],[1,1],[2,3],[5,2],[4,0],[3,1],[2,2],[6,3],[1,2],[5,3],[3,0],[4,1],[6,2],[2,1]],
    [[10,1],[3,3],[4,0],[5,2],[6,1],[2,0],[2,3],[5,1],[4,2],[3,1],[9,2],[6,3],[8,2],[5,3],[1,0],[4,1],[13,0],[10,3]],
    [[6,0],[3,3],[4,2],[5,1],[1,0],[6,2],[2,3],[5,2],[4,0],[3,1],[2,2],[6,3],[1,2],[5,3],[3,0],[4,1],[6,1],[13,0]]
  ]
  function fresh(seed=Date.now(),face=0,xp=0,guide=false,hard=false,look=null) {
    const max=(look?roles[face].max:72)+(xp>=80?8:0)
    const s={seed:seed>>>0,rand:seed>>>0,serial:0,face,act:0,step:0,xp,guide,hard,
      hp:max,max,coins:25,deck:[],wins:0,earned:0,relics:[],history:[],fragments:0,
      totalTurns:0,highest:0,totalRes:0,started:false,route:null,log:[]}
    for (const [r,v] of starters[look?face:0]) add(s,r,v)
    plot(s)
    if(look){
      s.look=look.slice()
      s.walked=0;s.melody=0
      s.b={type:'fight',sprite:'metronome',name:foes[0][1],hp:80,max:80,turn:1,res:0,swap:1,hand:[],draw:s.deck.map(c=>c.id),discard:[],selected:[],combo:0,pending:null,log:''}
      world.initialize(s)
    }else battle(s,'fight')
    return s
  }
  function embark(seed=Date.now(),face=0,xp=0,guide=false,hard=false,look=[0,roles[face].dye]){
    return fresh(seed,face,xp,guide,hard,look)
  }
  function concert(seed=Date.now(),maestro=0,xp=0,guide=false,hard=false,look=null,avatar=C.masters[maestro]?.avatar){
    const m=C.masters[maestro]
    if(!m||!roles[avatar])throw Error('請先選擇音樂家與旅人')
    const s=embark(seed,avatar,xp,guide,hard,look||[0,roles[avatar].dye])
    s.maestro=maestro
    s.score=[]
    s.studios=0
    s.coins=14
    s.hp=s.max=m.max+(xp>=80?8:0)
    s.deck=[];s.serial=0
    for(const [rank,suit] of m.deck)add(s,rank,suit)
    s.deck.at(-1).accent=true
    Object.assign(s.b,bar(s))
    s.b.draw=s.deck.map(c=>c.id)
    return s
  }
  function bar(s){
    return {memory:[],charge:0,moon:false,colors:0,finale:false,inspiration:1,swap:s.hard?1:2,swapped:false,res:s.field.done.includes('tune')?12:0}
  }
  function tune(s,input){
    if(!modern(s)||s.phase!=='tune'||s.field.source!=='tune'||!C.solved(s.act,input))return false
    s.studios++
    advance(s)
    return true
  }
  function inspire(s){
    if(s.phase!=='battle'||(modern(s)&&!s.b.inspiration))return false
    s.b.selected=suggest(s)
    if(modern(s))s.b.inspiration--
    return true
  }
  function finale(s){
    if(!modern(s)||s.phase!=='battle'||s.b.res<C.cost)return false
    s.b.finale=!s.b.finale
    return true
  }
  // In v1 a draw bonus could leave up to eight cards in the player's hand.
  // Keep selected cards and return the overflow to the top of the draw pile.
  function restore(s) {
    if(s.field)world.restore(s)
    if(s.phase==='field'&&!s.field)throw Error('缺少行旅記錄')
    const b=s.b
    if(b.sprite==='metronome')b.name=foes[0][1]
    if(b.combo==null){
      b.combo=0
      b.pending=null
      if(!s.started && s.face===0)b.res=10
      b.free=null
      b.regen=0
      b.discount=b.double=false
    }
    if(s.maestro!=null){
      if(!modern(s)||!s.field||!Array.isArray(s.score)||s.score.length>384||!Array.isArray(b.memory)||!Number.isInteger(b.charge)||!Number.isInteger(b.colors))throw Error('協奏記錄無效')
      b.swap=Math.min(b.swap,s.hard?1:2)
    }else b.swap=Math.min(b.swap,1)
    b.hand=b.hand.filter(id=>card(s,id))
    b.draw=b.draw.filter(id=>card(s,id))
    b.discard=b.discard.filter(id=>card(s,id))
    b.selected=b.selected.filter(id=>b.hand.includes(id))
    for(let i=b.hand.length-1;i>=0 && b.hand.length>6;i--){
      if(!b.selected.includes(b.hand[i]))b.draw.push(...b.hand.splice(i,1))
    }
    return s
  }
  function plot(s) {
    const middle = shuffle(s,['shop','event','rest'])
    s.route=[['fight'],[middle[0],middle[1]],['fight','elite'],[middle[2],middle[0]==='rest'?'event':'rest'],['boss']]
    if (s.route[3][0]===s.route[3][1]) s.route[3][1]='shop'
    if(s.act===1) {
      s.route[1]=['event','shop']
      s.route[3]=['rest',pick(s,['event','shop'])]
    }
  }
  function draw(s,n) {
    const b=s.b
    while(n-->0) {
      if(!b.draw.length) { b.draw=shuffle(s,b.discard);b.discard=[] }
      if(!b.draw.length) break
      b.hand.push(b.draw.pop())
    }
  }
  function battle(s,type) {
    const a=s.act,boss=type==='boss',elite=type==='elite'
    const guardian=modern(s)&&type==='fight'&&world.progress(s)===2
    const fieldFoes=[[0,1,4],[1,0,3],[1,3,4],[0,3,4,5]]
    const rival=()=>pick(s,fieldFoes[a].map(i=>foes[i]).filter(([id])=>id!==s.b?.sprite))
    const foe = guardian?C.guardians[a]:boss?bosses[a]:elite?foes[2]:!s.wins&&(!s.field||s.guide)?foes[0]:modern(s)?rival():pick(s,foes.filter(([id])=>id!==s.b?.sprite && id!==bosses[a][0] && (id!=='dragon'||a>=2)))
    const base= (boss?[138,188,235,315][a]:elite?128+36*a:80+32*a+(s.step===2?15:0)+(s.field&&s.guide&&!s.wins?8:0))
    // Give the first two movements teeth without raising the tutorial hit or
    // applying another multiplier to the already tougher Rhapsody encounters.
    const bossLife=s.hard?[204,281,371,480]:[198,262,320,414]
    const guardianLife=s.hard?[171,230,289,348]:[163,218,249,300]
    const commonLife=elite?148+a*53:(!s.wins?98:107)+a*45
    const goal=boss?bossLife[a]:guardian?guardianLife[a]:Math.round(commonLife*(s.hard?1.16:1))
    const max=modern(s)?goal:Math.round(base*(1+.04*a)*(s.hard?1.28:1)*(s.field&&s.wins?1.08+.025*a:1))
    s.phase='battle'
    s.b={type,sprite:foe[0],name:foe[1],hp:max,max,turn:1,res:s.face===0?10:0,swap:1,
      hand:[],draw:shuffle(s,s.deck.map(c=>c.id)),discard:[],selected:[],combo:0,pending:null,log:''}
    const b=s.b
    if(modern(s))Object.assign(b,bar(s),{guardian})
    if(!s.wins && s.guide){
      // The guided phrase teaches guarding, leaving a spade to release the charge.
      const start=[s.maestro===1?10:6,5,4,3,2,1]
      b.draw=[...b.draw.filter(id=>!start.includes(id)),...start.filter(id=>b.draw.includes(id))]
    }
    draw(s,6)
    s.history.push([s.act,s.step,type])
  }
  function poker(cards) {
    const rs=cards.map(c=>c.r).sort((a,b)=>a-b)
    const counts=[...new Set(rs)].map(r=>rs.filter(v=>v===r).length)
    const four=rs.length===4
    const flush=four && cards.every(c=>c.s===cards[0].s)
    const straight=four && counts.length===4 && (rs[3]-rs[0]===3 || rs.join()==='1,11,12,13')
    if (straight && flush) return '同花順'
    if (counts.includes(4)) return '四條'
    if (flush) return '同花'
    if (straight) return '順子'
    if (counts.includes(3)) return '三條'
    if (counts.filter(n=>n===2).length===2) return '兩對'
    return counts.includes(2)?'對子':'散牌'
  }
  // Stable public helpers, including for UI clients from the one-beat migration.
  const beats=()=>4, cost=()=>1
  const scores={
    metronome:[[1,2,0,1],['吞月回息','狐火掠弦','九尾噬音']],
    owl:       [[1,2,0,1],['歸巢','夜啼','逆羽狂風']],
    ghost:     [[1,0,2,1],['殘響重聚','回聲索命','千魂悲歌']],
    conductor: [[2,1,0,2],['無聲休止','斷拍','末日齊奏']],
    dragon:    [[1,2,1,2],['飲月','潮音','蒼龍吞月']],
    golem:     [[2,0,2,1],['磐石再生','沉鼓','裂谷震鳴']],
    flame:     [[2,1,2,2],['餘燼再燃','火舞','萬音俱焚']]
  }
  function intent(s) {
    const {type,turn,sprite}=s.b
    const [pattern,names]=s.b.guardian?C.guardians[s.act].slice(2):scores[sprite]
    const kind=pattern[(turn-1)%pattern.length]
    if(modern(s)){
      const raging=type==='boss'&&s.b.hp*2<=s.b.max
      const base=s.hard?[26,30,34,35][s.act]:s.wins?[25,27,29,30][s.act]:21
      const attack=base+(type==='boss'||s.b.guardian?4:type==='elite'?3:0)+(raging?4:0)+Math.floor((turn-1)/4)*3
      return {heavy:kind===2,power:kind===2?Math.round(attack*1.48):kind?attack:0,
        heal:kind===0?10+s.act*4:0,label:['修復','攻擊','蓄力重擊'][kind],name:names[kind],raging}
    }
    const attack=(s.hard?16+7*s.act:12+6*s.act)+(type==='boss'?5:type==='elite'?3:0)+Math.floor((turn-1)/4)*3+(s.field&&s.wins?1+s.act:0)
    return {
      heavy:kind===2, power:kind===2?Math.round(attack*1.5):kind===1?attack:0,
      heal:kind===0?12+s.act*4:0,label:['修復','攻擊','蓄力重擊'][kind],name:names[kind]
    }
  }
  function stats(s,c) {
    const def=catalog[c.r]
    let hit=def[3]+(c.s===1?2:c.s===3?1:0)+(c.s===3 && s.xp>=30?1:0)
    let block=def[4]+(c.s===0?2:c.s===3?1:0)
    if (c.s===1 && has(s,'drum')) hit+=2
    if (c.s===2 && has(s,'gold')) hit+=3
    if (def[1]==='I' && has(s,'clay')) hit+=3
    if (def[1]==='vi' && s.face===2&&!modern(s)) hit+=5
    if (def[3]>0 || c.r===7) hit+=c.level*3
    else block+=c.level*3
    return {hit,block}
  }
  // Older campaigns use their original scoring. In a concert, Liszt's audible
  // order also controls the length of his attack.
  function preview(s,ids=s.b.selected) {
    const b=s.b,foe=intent(s)
    const valid=ids.length>0 && ids.length<=4 && new Set(ids).size===ids.length &&
      ids.every(id=>b.hand.includes(id) && card(s,id))
    const cards=valid?ids.map(id=>card(s,id)):[]
    const hand=poker(cards), degrees=cards.map(degree)
    const v=degrees.includes('V⁷'), tonic=degrees.includes('I'), minor=degrees.includes('vi')
    const interrupt=v && minor && foe.heavy
    const cadence=interrupt?'阻礙進行':v&&tonic?'完全終止':v&&minor?'阻礙進行':v?'半終止':''
    const combo=(cadence || combos[hand])?Math.min(4,(b.combo||0)+1):0
    const live=modern(s)
    const comboBonus=Math.max(0,combo-1)*(live?2:4)
    const bonus=(live?C.bonus:combos)[hand]+(has(s,'bell') && ['對子','兩對','三條','四條'].includes(hand)?6:0)
    let hit=bonus+comboBonus,block=0,heal=0
    let res=(valid && s.xp>=160?2:0)+(cadence?(live?8:15):0)+(combos[hand]?(live?6:10):0)
    const kinds=new Set(cards.map(c=>c.s))
    const played=cards.map(c=>{
      const info=stats(s,c)
      if(degree(c)==='IV' && cards.length===4) info.hit+=4
      if(c.r===7 && combos[hand]) info.hit+=7
      return {c,...info}
    })
    const strongest=new Map(),pairs=new Set()
    if(!live&&s.face===0) for (const a of played) {
      const prev=strongest.get(a.c.r)
      if(prev)pairs.add(a.c.r)
      const strength=x=>x.hit+x.block
      if(!prev || strength(a)>strength(prev) || (strength(a)===strength(prev) && a.c.id<prev.c.id))
        strongest.set(a.c.r,a)
    }
    for(const a of played) {
      const c=a.c
      const echo=pairs.has(c.r) && strongest.get(c.r)===a
      const times=1+Number(c.trill)+Number(echo)
      hit+=a.hit*times
      block+=a.block*times
      if(c.s===2) res+=4*times
      if(!live && c.s===0 && has(s,'rose')) heal+=times
      if(c.r===8) heal+=times*(live?2:3)
    }
    if(!live&&s.face===2) block+=kinds.size*2
    if(!live&&s.face===1 && valid) hit+=(cards.length===4?7:0)+(b.turn===1?8:0)
    if(live&&valid){
      if(kinds.has(0)&&has(s,'rose'))heal++
      if(cards.length<3&&has(s,'hush'))hit+=9
      if(kinds.size>=3&&has(s,'tone'))res+=5
      if(has(s,'reed')&&C.chain(cards.map(c=>c.r))>=3)block+=4
    }
    if(kinds.has(3)&&has(s,'flute'))block+=live?3:5
    if(cards.length===4&&has(s,'beat'))hit+=6
    if(valid && (live?b.swapped:!b.swap) && has(s,'star'))hit+=8
    if(cadence==='完全終止'){hit+=live?7:15;block+=live?5:10}
    if(cadence==='半終止')block+=live?3:8
    if(cadence==='阻礙進行')hit+=live?5:8
    if(cadence && has(s,'bow'))hit+=6
    if(valid && s.field){
      if(!live){
        if(s.face===1&&cards.length===4)block+=3
        hit+=roles[s.face].power
        block+=roles[s.face].armor
      }
      if(b.turn===1&&world.noteCount(s)===3)block+=live?4:8
    }
    const e=live?C.effect(s,cards,block):null
    if(e){hit+=e.hit;block+=e.block;heal+=e.heal}
    const damage=interrupt||hit>=b.hp?0:Math.max(0,foe.power-block)
    return {...e,skillHit:e?.hit||0,skillBlock:e?.block||0,hit,block,cadence,damage,hand,bonus,used:ids.length,heal:Math.min(heal,s.max-s.hp),
      res,interrupt,foe,combo,comboBonus,valid}
  }
  function suggest(s) {
    if(s.phase!=='battle')return []
    const b=s.b
    let value=-Infinity,choice=[]
    const options=s.maestro===2?b.hand.slice().sort((a,c)=>card(s,a).r-card(s,c).r):b.hand
    // Only 56 possible selections from six cards. Defensive value stops once
    // guard would fully block the current attack. Leave spare cards on lethal.
    function search(ids,start) {
      if(ids.length){
        const p=preview(s,ids)
        const loss=Math.max(0,p.damage-(modern(s)?4:6))
        const future=s.maestro===3&&p.next.moon&&!b.moon?(b.hp>p.hit?18:0):0
        const score=p.hit>=b.hp?10000+p.heal*2+p.res*.18-ids.length:
          p.hit+future-loss*(s.hp<=s.max/3?3:1.45)+p.heal*1.75+p.res*.1+(p.damage===0?2:0)
        if(score>value){value=score;choice=ids}
      }
      if(ids.length<4)for(let i=start;i<options.length;i++)search([...ids,options[i]],i+1)
    }
    search([],0)
    return choice
  }
  function select(s,id,index=4) {
    if(s.phase!=='battle'||!s.b.hand.includes(id)) return
    const a=s.b.selected
    if(a.includes(id)) {a.splice(a.indexOf(id),1);if(index===4)return}
    if(a.length<4) a.splice(index,0,id)
  }
  function exchange(s) {
    const b=s.b
    if(s.phase!=='battle'||b.swap<1||!b.selected.length) return false
    const old=b.selected
    b.hand=b.hand.filter(id=>!old.includes(id))
    draw(s,old.length)
    b.discard.push(...old)
    draw(s,6-b.hand.length)
    b.selected=[]
    if(modern(s)){b.swapped=true;b.swap--}
    else b.swap=0
    s.started=true
    return true
  }
  function resonate(s,n) {
    s.b.res=Math.min(100,s.b.res+n)
    s.totalRes+=n
  }
  function perform(s) {
    if(s.phase!=='battle')return
    const p=preview(s),b=s.b
    if(!p.valid)return
    s.started=true
    s.totalTurns++
    s.highest=Math.max(p.hit,s.highest)
    b.hp=Math.max(0,b.hp-p.hit)
    s.hp+=p.heal
    if(modern(s))C.commit(s,b.selected.map(id=>card(s,id)),p)
    resonate(s,p.res)
    b.combo=p.combo
    b.log=[p.title,p.hand,p.cadence,p.combo>1?p.combo+' 連奏':'','傷害 '+p.hit,'護盾 '+p.block,p.heal?'回復 '+p.heal:''].filter(Boolean).join(' · ')
    // Spend the actual cards now. An interrupted/reloaded enemy turn cannot
    // replay an attack or change which cards will be replenished.
    b.hand=b.hand.filter(id=>!b.selected.includes(id))
    b.discard.push(...b.selected)
    b.selected=[]
    if(!b.hp)win(s)
    else {
      b.pending=p
      s.phase='reaction'
    }
    return p
  }
  function responses(s) {
    if(s.phase!=='reaction'||!s.b.pending)return []
    const b=s.b,p=b.pending,f=p.foe
    const kind=p.interrupt?'interrupt':f.heal?'heal':f.heavy?'heavy':'attack'
    const base={kind,damage:0,blocked:p.interrupt?f.power:0,reflected:0,heal:0,enemyHeal:0,perfect:p.interrupt,res:0}
    if(p.interrupt || f.heal) {
      const reflected=Math.min(b.hp,p.interrupt?12:6)
      const heal=Math.min(s.max-s.hp,modern(s)?(p.interrupt?3:6):p.interrupt?6:10)
      const enemyHeal=Math.min(b.max-b.hp,f.heal)
      return [
        {...base,id:'pursue',title:'追擊',reflected,desc:(f.heal?'阻止修復，':'')+'造成 '+reflected+' 傷害'},
        {...base,id:'recover',title:'調息',heal,enemyHeal,res:12,
          desc:(heal?'回復 '+heal+'，':'')+'共鳴 +12'+(enemyHeal?'，敵方回復 '+enemyHeal:'')}
      ]
    }
    const damage=Math.max(0,f.power-p.block)
    const guarded=Math.max(0,damage-(modern(s)?4:6))
    const charge=s.maestro===1?Math.min(3-b.charge,guarded?1:2):0
    const reflected=damage>=s.hp?0:Math.min(b.hp,8+2*s.act)
    return [
      {...base,id:'guard',title:'防守',damage:guarded,blocked:f.power-guarded,perfect:!guarded,res:6,
        charge,desc:(guarded?'受傷 '+guarded:'完全格擋')+'，共鳴 +6'+(charge?'，蓄勢 +'+charge:'')},
      {...base,id:'counter',title:'反擊',damage,blocked:f.power-damage,reflected,perfect:!damage,
        desc:damage>=s.hp?'承受 '+damage+'，將戰敗':(damage?'受傷 '+damage:'無傷')+'，反擊 '+reflected}
    ]
  }
  function respond(s,id) {
    const r=responses(s).find(opt=>opt.id===id)
    if(!r)return
    const b=s.b
    // Enemy damage lands first. Counter damage is zero on a lethal blow.
    s.hp=Math.max(0,Math.min(s.max,s.hp+r.heal-r.damage))
    b.hp=Math.max(0,Math.min(b.max,b.hp+r.enemyHeal-r.reflected))
    if(r.charge)b.charge+=r.charge
    resonate(s,r.res)
    b.log+=' · '+b.pending.foe.name+' · '+r.title+' '+r.desc
    b.pending=null
    if(!s.hp)s.phase='lost'
    else if(!b.hp)win(s)
    else {
      draw(s,6-b.hand.length)
      b.turn++
      if(modern(s))b.swapped=false
      else b.swap=1
      s.phase='battle'
    }
    return r
  }
  function randomRelic(s) {
    if(modern(s)&&s.relics.length>=4)return {type:'upgrade'}
    const available=Object.keys(modern(s)?concertRelics:relics).filter(k=>!has(s,k))
    return available.length?{type:'relic',key:pick(s,available)}:{type:'life'}
  }
  function draft(s,accent=false){
    const [rank,suit]=pick(s,C.who(s).draft)
    const c=make(s,rank,suit)
    if(accent)c.accent=true
    return c
  }
  function win(s) {
    const b=s.b, boss=b.type==='boss',elite=b.type==='elite'
    const extra=Math.floor(b.res/20)*(modern(s)?2:4)
    const coins=(modern(s)?(boss?28:elite?24:b.guardian?18:13):boss?46:elite?38:23)+extra
    const xp=boss?24:elite?16:10
    s.earned+=xp
    s.wins++
    s.coins+=coins
    if(boss) s.fragments++
    if(modern(s))s.hp=Math.min(s.max,s.hp+(boss?(s.hard?5:10):0)+(has(s,'moon')?3:0))
    else if(boss||has(s,'moon')) s.hp=Math.min(s.max,s.hp+(boss?(s.hard?8:18):0)+(has(s,'moon')?7:0))
    s.prize={coins,xp,extra}
    if(s.fragments===4){s.phase='won';return}
    s.phase='loot'
    const c=modern(s)?draft(s,b.guardian||elite||boss):make(s,pick(s,[1,2,3,4,5,6,7,8,9,10,11,12,13]),Math.floor(next(s)*4))
    c.level=(boss||elite||b.guardian||b.res>=50)?1:0
    if(modern(s)){
      // Only four relics. Ordinary victories offer two playable cards,
      // guardians engrave trills and bosses support deck thinning.
      let d=make(s,7+Math.floor(next(s)*7),Math.floor(next(s)*4))
      if(d.r===c.r&&d.s===c.s)d.s=(c.s+1)%4
      const change=boss?{type:'remove'}:(elite||b.guardian)?{type:s.deck.filter(c=>c.trill).length<3?'trill':'upgrade'}:{type:'card',card:d}
      const extraOffer=(boss||elite||s.wins%2===0)?randomRelic(s):{type:'upgrade'}
      s.choices=[{type:'card',card:c},change,extraOffer]
      return
    }
    const change=s.wins===1 || (next(s)<.32 && s.deck.some(c=>!c.trill))?'trill':'upgrade'
    s.choices=[{type:'card',card:c},{type:change},randomRelic(s)]
  }
  function advance(s) {
    if(s.field){
      const f=s.field
      if(s.phase==='loot'&&s.b.type==='boss'){
        s.act++;s.step=0;plot(s);world.initialize(s)
      }else{
        if(s.phase==='shop')f.shelf=s.choices
        else if(f.source&&!f.done.includes(f.source))f.done.push(f.source)
        if(s.phase==='loot'){f.grace=4;f.grass=-1;f.noise=0}
        s.step=world.progress(s)*2
        f.source=''
        s.phase='field'
      }
      s.choices=[]
      return
    }
    if(s.step===4){s.act++;s.step=0;plot(s)}
    else s.step++
    s.phase='map'
    s.choices=[]
  }
  function eligible(s,kind,c) {
    if(modern(s)&&kind==='upgrade')return c.level<2
    if(modern(s)&&kind==='trill'&&s.deck.filter(c=>c.trill).length>=3)return false
    return kind==='trill'?!c.trill:kind==='remove'?s.deck.length>9 && (degree(c)!=='V⁷'||s.deck.some(d=>d.id!==c.id && degree(d)==='V⁷')):true
  }
  function take(s,i,id) {
    const phase=s.phase
    if(phase==='tune'&&i===-1){s.field.source='';advance(s);return true}
    if(!['loot','shop','event','rest'].includes(phase)) return false
    if(i===-1){
      if(phase==='loot') s.coins+=modern(s)?6:12
      if(s.field&&(phase==='rest'||phase==='event'))s.field.source=''
      advance(s);return true
    }
    const option=s.choices[i]
    if(!option || option.sold || s.coins<(option.price||0) || s.hp<=(option.hurt||0)) return false
    const c=card(s,id),kind=option.type
    if(kind==='relic'&&modern(s)&&(has(s,option.key)||s.relics.length>=4))return false
    if(['trill','remove','upgrade'].includes(kind) && (!c||!eligible(s,kind,c))) return false
    s.coins-=option.price||0
    s.hp-=option.hurt||0
    switch(kind){
      // The merchant / event retains a receipt, independent from future
      // upgrades in the player's deck. JSON round trips cannot share aliases.
      case 'card': s.deck.push({...option.card});break
      case 'relic': if(!has(s,option.key)) s.relics.push(option.key);break
      case 'upgrade': c.level++;break
      case 'trill': c.trill=true;break
      case 'heal': s.hp=Math.min(s.max,s.hp+option.value);break
      case 'remove':
        s.deck=s.deck.filter(d=>d.id!==id)
        for(const pile of ['hand','draw','discard','selected'])s.b[pile]=s.b[pile].filter(v=>v!==id)
        break
      case 'life': s.max+=8;s.hp+=8;break
      case 'money': s.coins+=option.value;break
      default: return false
    }
    if(phase==='shop') option.sold=true
    else advance(s)
    return true
  }
  const events=[
    ['失落的羽調式','石峰間，一位揹著月琴的彝族老人正在尋找失落的羽調式。要用《平均律》回應他的旋律嗎？'],
    ['霧中的渡船','船夫說，湖心的月光能洗去琴弦上的雜音。他也願意用一袋金幣換你的一段記憶。'],
    ['鐘樓下的琴匠','琴匠能把遠方的回聲嵌進琴身。你也可以坐下來，和他分享一碗熱茶。'],
    ['不熄的篝火','火塘旁的樂師敲出低沉的節奏。留下一支曲子，或帶走一點火光。']
  ]
  function travel(s,type) {
    if(s.field||s.phase!=='map'||!s.route[s.step].includes(type)) return false
    return visit(s,type)
  }
  function step(s,dir){
    const out=world.move(s,dir)
    if(!out)return null
    if(out.encounter){
      s.field.source=out.encounter
      s.step=world.progress(s)*2
      battle(s,'fight')
    }
    return out
  }
  function interact(s,id){
    if(s.phase!=='field')return false
    const p=world.point(s,id)
    if(!p||!world.active(s,p)||['wild','note'].includes(p.type)||world.distance(p,s.field)>(p.type==='boss'?2:1))return false
    if(p.type==='boss'&&world.progress(s)<world.required(s))return false
    s.field.source=id
    s.step=world.progress(s)*2
    if(p.type==='shop'&&s.field.shelf){
      s.phase='shop'
      s.choices=s.field.shelf.map(o=>!o.sold&&o.type==='relic'&&(has(s,o.key)||modern(s)&&s.relics.length>=4)?(modern(s)?{type:'upgrade',price:24}:{type:'life',price:o.price}):o)
      return true
    }
    return visit(s,p.type)
  }
  function visit(s,type) {
    if(['fight','elite','boss'].includes(type)) {battle(s,type);return true}
    s.phase=type
    if(type==='tune')s.choices=[]
    if(!s.field||!s.history.some(h=>h[0]===s.act&&h[2]===type))s.history.push([s.act,s.step,type])
    if(type==='rest') s.choices=[{type:'heal',value:Math.ceil(s.max*(modern(s)?.28:.35))},{type:'upgrade'},{type:'remove'}]
    if(type==='shop') {
      const c=modern(s)?draft(s,true):make(s,7+Math.floor(next(s)*7),Math.floor(next(s)*4))
      c.level=1
      s.choices=[{type:'card',card:c,price:32},{...randomRelic(s),price:modern(s)&&s.relics.length>=4?24:55},{type:'remove',price:22},{type:'heal',value:modern(s)?16:24,price:modern(s)?32:25}]
    }
    if(type==='event'){
      s.event=s.field?[2,0,1,3][s.act]:s.act===1&&s.step===1?0:pick(s,[1,2,3])
      const c=(s.field&&s.field.eventCard)||make(s,6,2);c.level=2
      if(s.field)s.field.eventCard=c
      s.choices=[
        [{...(has(s,'clay')||modern(s)&&s.relics.length>=4?{type:'life'}:{type:'relic',key:'clay'}),hurt:10},{type:'card',card:c,price:50}],
        [{type:'remove'},{type:'money',value:42,hurt:7}],
        [{type:modern(s)&&s.deck.filter(c=>c.trill).length>=3?'upgrade':'trill',price:28},{type:'heal',value:16}],
        [{type:'upgrade'},{type:'life',price:20}]
      ][s.event]
    }
    return true
  }
  return {suits,ranks,movements,numerals,keys,faces,relics,catalog,combos,bosses,xpLevels,events,roles,starters,embark,step,interact,C,modern,relicInfo,concert,tune,inspire,finale,
    card,has,degree,name,fresh,restore,poker,beats,cost,intent,stats,preview,suggest,select,exchange,perform,responses,respond,eligible,take,travel}
})()
if (typeof module!=='undefined') module.exports=Saga
