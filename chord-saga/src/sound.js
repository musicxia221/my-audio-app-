/*
 * Chord SAGA · a performed score, not a repeating sound file.
 * All parts share a diatonic pitch space with the player's chords. Phrases are
 * written in eighth notes. Notes in the tune are scale degrees, with 0 = I.
 * The transport is shared by real-time playback and the offline listening test.
 */
const createSagaScore = ctx => {
  'use strict'
  const tau = Math.PI * 2
  const ratio = x => 2 ** (x/12)
  const hz = n => 440 * ratio(n-69)
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v))
  const volume = (v,d) => Number.isFinite(v) ? clamp(v,0,1) : d
  const roots = [48,50,43,45]
  const scale = [0,2,4,5,7,9,11]
  const midi = (a,d) => roots[a]+12*Math.floor(d/7)+scale[(d%7+7)%7]
  const makeRandom = seed => () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*2-1
  const gain = (value,output) => {
    const g=ctx.createGain(); g.gain.value=value
    if(output)g.connect(output)
    return g
  }

  // Two separate mix buses. The score ducks under a performance or an impact,
  // while switching to the enemy does not restart the bar or the current motif.
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-9;limiter.knee.value=7;limiter.ratio.value=12
  limiter.attack.value=.002;limiter.release.value=.16
  limiter.connect(ctx.destination)
  const master=gain(.94,limiter),bg=gain(.72,master),touch=gain(.81,master)
  const focus=gain(1,bg)
  const send=gain(1), returns=gain(.33,master)
  const ir=ctx.createBuffer(2,Math.round(1.9*ctx.sampleRate),ctx.sampleRate)
  for(let ch=0;ch<2;ch++){
    const wave=ir.getChannelData(ch),rng=makeRandom(75+ch)
    let v=0
    for(let i=0;i<wave.length;i++){
      const sec=i/ctx.sampleRate
      v=.65*v+.35*rng()
      wave[i]=sec<.018?0:v*Math.exp(-sec*3.7)
    }
    for(const [delay,level] of [[.021,.96],[.038,.68],[.065,.55],[.113,.39]])wave[Math.floor((delay+ch*.005)*ctx.sampleRate)]+=level
  }
  const space=ctx.createConvolver()
  space.buffer=ir
  send.connect(space).connect(returns)
  bg.connect(gain(.82,send));touch.connect(gain(.59,send))
  const insts=new Map()
  // The string's delay line is excited with a comb-filtered pick. A fractional
  // playback ratio compensates for the damping filter's pitch offset.
  const rate=24000
  function sample(id,seconds,fill){
    if(insts.has(id))return insts.get(id)
    const buffer=ctx.createBuffer(1,Math.ceil(rate*seconds),rate)
    const data=buffer.getChannelData(0)
    fill(data,makeRandom(234671+id.length*503+id.charCodeAt(0)*811))
    let peak=.001
    for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]))
    for(let i=0;i<data.length;i++)data[i]=data[i]/peak*Math.min(1,i/14,(data.length-1-i)/500)
    insts.set(id,buffer)
    return buffer
  }
  function stringBuffer(kind,m){
    return sample(kind+m,kind==='lute'?1.5:2.65,(data,rng)=>{
      const f=hz(m),warm=kind==='harp',bright=kind==='lute'
      const filter=warm?.49:bright?.27:.38
      const period=Math.max(4,Math.round(rate/f-filter))
      const freq=rate/(period+filter)
      const excitation=new Float32Array(period)
      let lp=0
      for(let i=0;i<period;i++){
        lp=.68*lp+.32*rng()
        excitation[i]=lp
      }
      const cut=Math.max(1,Math.round(period*(warm?.26:bright?.091:.138)))
      for(let i=0;i<period;i++)data[i]=(excitation[i]-excitation[(i+cut)%period])*(warm?.32:.68)
      const attenuation=Math.exp(-(bright?3.8:2.15)/freq)
      for(let i=period;i<data.length;i++){
        const j=i-period
        data[i]=((1-filter)*data[j]+filter*data[(j||period)-1])*attenuation
      }
      for(let i=0;i<data.length;i++){
        const t=i/rate, ph=tau*freq*t
        const body=.32*Math.sin(ph)+.126*Math.sin(2.001*ph)+.057*Math.sin(3.006*ph)
        const snap=(.125*Math.sin(5.016*ph)+.09*Math.sin(7.025*ph)+.025*rng())*Math.exp(-t*23)
        data[i]+=body*Math.exp(-t*(bright?5.6:2.8))+snap*(bright?1.5:warm?.35:.9)
        if(!bright&&!warm)data[i]+=.14*Math.sin(ph*1.005)*Math.exp(-2*t)
      }
    })
  }
  function tuned(kind){
    const low=kind==='skin'||kind==='boom',ring=kind==='plate'||kind==='bell'
    return sample(kind,ring?3.45:low?1.35:kind==='wood'?.23:1.5,(data,rng)=>{
      let a=0,v=0
      const modes=kind==='plate'?[[1,1,1.6],[1.49,.52,2.8],[2.20,.41,1.8],[3.12,.21,3.2],[4.73,.2,4.1],[6.8,.19,4.9],[8.11,.21,5.4]]:
        [[1,1,2.15],[2.001,.34,2.72],[3.015,.26,5],[4.19,.18,6.4],[5.25,.12,9.5]]
      for(let i=0;i<data.length;i++){
        const t=i/rate,x=rng()
        a=.83*a+.17*x;v=.94*v+.06*a
        if(ring){
          const ph=tau*(kind==='plate'?131:523.25)*t
          for(const [part,vel,decay] of modes)data[i]+=vel*Math.sin(ph*part)*Math.exp(-t*decay)
          data[i]+=.13*a*Math.exp(-25*t)
        }else if(low){
          const base=kind==='boom'?54:103
          const ph=tau*(base*t+2.6*(1-Math.exp(-32*t)))
          data[i]=(.7*Math.sin(ph)+.25*Math.sin(ph*1.51)+.2*Math.sin(ph*2.1))*Math.exp(-t*(kind==='boom'?5.1:8.7))
             +.6*a*Math.exp(-22*t)+.23*x*Math.exp(-97*t)
        }else if(kind==='wood'){
          data[i]=(.67*Math.sin(tau*481*t)+.38*Math.sin(tau*813*t)+a)*Math.exp(-t*37)
        }else data[i]=kind==='wind'?v:kind==='hiss'?x-a:x
      }
    })
  }
  function bus(dest,pan){
    if(Math.abs(pan)<.015||!ctx.createStereoPanner)return dest
    const p=ctx.createStereoPanner();p.pan.value=clamp(pan,-1,1);p.connect(dest)
    return p
  }
  function strike(dest,kind,n,t,level,pan=0,len=2.5){
    const src=ctx.createBufferSource()
    let speed=1
    if(['harp','lute','keys'].includes(kind)){
      const key=clamp(Math.round(n/3)*3,36,84)
      const f=hz(key),filter=kind==='harp'?.49:kind==='lute'?.27:.38
      src.buffer=stringBuffer(kind,key)
      speed=hz(n)*(Math.round(rate/f-filter)+filter)/rate
    }else{
      src.buffer=tuned(kind)
      speed=kind==='plate'?ratio(n-48):kind==='bell'?ratio(n-72):n
    }
    speed=clamp(speed,.32,3)
    src.playbackRate.setValueAtTime(speed,t)
    const amp=gain(0,bus(dest,pan)), life=Math.min(len,src.buffer.duration/speed)
    amp.gain.setValueAtTime(level,t)
    amp.gain.setValueAtTime(level,t+life*.62)
    amp.gain.linearRampToValueAtTime(0,t+life)
    src.connect(amp);src.start(t);src.stop(t+life+.005)
  }
  const waves={}
  for(const [id,amps] of Object.entries({
    bow:[0,1,.44,.28,.16,.115,.075,.053,.035,.026,.021,.016,.015,.011,.005],
    flute:[0,1,.21,.092,.03,.013,.01,.005],
    cello:[0,1,.59,.29,.24,.14,.053,.037,.015],
    reed:[0,1,.11,.341,.045,.085,.019,.028,.013],
    horn:[0,1,.56,.474,.268,.19,.12,.092,.056,.02,.01]
  })) waves[id]=ctx.createPeriodicWave(new Float32Array(amps.length),new Float32Array(amps))
  function sustain(dest,kind,n,t,len,level,pan=0,slide=0){
    const amp=gain(0,bus(dest,pan))
    const wind=kind==='flute'||kind==='reed'
    const attack=Math.min(len*.25,wind?.075:kind==='bow'?.43:.115)
    const release=wind?.21:kind==='bow'?.54:.29
    const end=t+len+release
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+attack)
    amp.gain.linearRampToValueAtTime(level*.76,t+len)
    amp.gain.exponentialRampToValueAtTime(.00005,end)
    const layers=kind==='bow'?[-5.5,5.5]:[0]
    const vibrato=ctx.createOscillator(),depth=gain(0)
    vibrato.frequency.value=wind?5.15:kind==='bow'?4.11:3.71
    depth.gain.setValueAtTime(0,t)
    depth.gain.linearRampToValueAtTime(wind?12:4,t+Math.min(.32,len*.58))
    vibrato.connect(depth);vibrato.start(t);vibrato.stop(end+.02)
    for(const cents of layers){
      const osc=ctx.createOscillator()
      osc.setPeriodicWave(waves[kind])
      osc.frequency.setValueAtTime(hz(n),t)
      osc.detune.setValueAtTime(cents+(wind?-24:-6),t)
      osc.detune.linearRampToValueAtTime(cents,t+attack)
      if(slide)osc.detune.linearRampToValueAtTime(cents+slide,t+len)
      depth.connect(osc.detune);osc.connect(amp);osc.start(t);osc.stop(end+.01)
    }
    if(wind)wash(dest,t,Math.min(len+.07,.7),level*.24,hz(n)*3.5,pan,.025)
  }
  function wash(dest,t,len,level,freq,pan=0,attack=.02,to=freq){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=gain(0,bus(dest,pan))
    src.buffer=tuned('air');src.loop=true
    filter.type='bandpass';filter.Q.value=1.25
    filter.frequency.setValueAtTime(freq,t)
    filter.frequency.exponentialRampToValueAtTime(to,t+len)
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+Math.min(attack,len*.86))
    amp.gain.exponentialRampToValueAtTime(.00001,t+len)
    src.connect(filter).connect(amp);src.start(t);src.stop(t+len+.005)
  }
  function sweep(dest,t,from,to,len,level,pan=0){
    const source=ctx.createOscillator(),amp=gain(0,bus(dest,pan))
    source.frequency.setValueAtTime(from,t)
    source.frequency.exponentialRampToValueAtTime(to,t+len*.82)
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+.009)
    amp.gain.exponentialRampToValueAtTime(.00001,t+len)
    source.connect(amp);source.start(t);source.stop(t+len+.01)
  }
  // Tune rows are written in eighth notes. A dash is a rest, a dot sustains.
  // All four movements exchange the rising-third, falling-step "seeker" call.
  const row = str => str.split('|').map(bar=>{
    const notes=bar.trim().split(/\s+/)
    return notes.map((token,i)=>{
      if(token==='-'||token==='.')return null
      let dur=1
      while(notes[i+dur]==='.')dur++
      return [+token,dur]
    })
  })
  const acts=[
    {title:'葉隙之聲',bpm:86,bar:8,theme:'flute',pick:'lute',kit:0,
      roots:[5,3,0,4,5,1,3,4,5,0,2,3,1,5,4,4],
      line:row('12 . . 14 13 . 11 - | 10 . . 9 7 . - - | 9 11 14 . . 16 15 14 | 11 . . . - - 9 11 | 12 . 14 16 . 14 12 . | 8 . 10 . 12 . 9 8 | 7 . . 10 12 . 14 . | 13 . . . - - - 11 | 12 11 9 . . 11 12 14 | 16 . . 15 14 . 11 . | 9 . 11 13 . . - - | 14 . 12 . 10 9 7 . | 8 . . 10 12 . 14 . | 16 . 14 12 . . 11 9 | 11 . . . 13 . 15 . | 13 . 11 . - - - -'),
      arp:[0,-1,4,7,-1,9,7,-1]},
    {title:'百柱回鳴',bpm:106,bar:8,theme:'reed',pick:'keys',kit:1,
      roots:[1,1,3,4,1,5,0,4,1,3,5,4,1,3,4,4],
      line:row('8 . 10 12 . 11 8 . | - 8 12 15 . 12 10 . | 10 . . 12 14 . 12 - | 11 . 8 6 . . - - | 8 10 12 15 . 14 12 . | 9 . 12 14 . 16 14 . | 11 . . 9 . 7 9 11 | 8 . . . - - - - | 15 . 12 10 . 8 10 . | 14 . 12 10 . 7 9 10 | 12 . 14 16 . 12 9 . | 11 . 8 6 . . - 6 | 8 10 12 15 . 12 10 . | 7 9 10 14 . . 12 . | 11 . 13 15 . 11 8 . | 6 . 8 11 . - 8 -'),
      arp:[0,4,-1,7,-1,4,9,-1]},
    {title:'銀潮',bpm:65,bar:6,theme:'flute',pick:'harp',kit:2,
      roots:[0,4,5,2,3,0,1,4,5,2,3,0,1,5,4,4],
      line:row('18 . 16 14 . . | 15 . . 13 15 18 | 19 . 16 14 . 12 | 11 . . - - - | 12 . 14 17 . 19 | 18 . . 16 14 11 | 12 . 15 17 . 16 | 15 . . - - 13 | 12 . 14 16 19 . | 20 . 18 16 . 13 | 14 . . 17 19 21 | 18 . . . - - | 17 . 15 12 . 10 | 9 11 12 14 . 16 | 15 . 13 11 . . | - - 11 13 . .'),
      arp:[0,4,7,9,11,7]},
    {title:'熾野',bpm:126,bar:8,theme:'horn',pick:'lute',kit:3,
      roots:[5,3,1,4,5,5,3,4,5,0,3,1,5,4,3,4],
      line:row('12 . 14 16 . 14 12 . | 10 . . 12 14 . 12 . | 8 . 10 12 . . 8 10 | 11 . . . - 11 13 15 | 16 . 14 12 . 9 12 . | 16 . 14 12 . 9 7 9 | 10 . . 12 14 . 17 . | 15 . . . - - 11 . | 12 14 16 19 . 16 14 . | 18 . 16 14 . 11 9 . | 10 . 12 14 . 17 14 . | 15 . . 12 10 . - 8 | 9 . 12 16 . 19 16 . | 15 . 13 11 . 8 11 . | 10 . . 12 14 17 19 . | 18 . 15 13 . - - 11'),
      arp:[0,7,4,7,0,4,9,7]}
  ]
  const locations={
    choose:{title:'殘卷序曲',bpm:74,bar:8,theme:'flute',pick:'keys',roots:[0,4,5,3,0,1,4,4],
      line:row('7 . 9 11 14 . . 16 | 15 . 13 11 . . - - | 12 . 14 16 . . 14 12 | 10 . . . - - - 7 | 9 . 11 14 16 . 14 . | 15 . 12 10 8 . . 10 | 11 . . 13 15 . 13 . | 11 . . . - - - -'),arp:[0,-1,4,7,-1,9,-1,4]},
    map:{title:'遠行者',bpm:84,bar:6,theme:'keys',pick:'lute',roots:[0,3,5,4,0,1,3,4],
      line:row('11 . 9 7 . 9 | 10 . 12 14 . - | 12 . 14 16 . 12 | 11 . . - - 8 | 9 . 11 14 . 11 | 12 . 10 8 . 10 | 10 . 12 14 16 14 | 13 . . 11 . -'),arp:[0,-1,4,7,-1,4]},
    rest:{title:'餘燼安眠',bpm:56,bar:8,theme:'flute',pick:'harp',roots:[3,0,5,4,3,2,1,0],
      line:row('- - 10 . 12 . 14 . | 11 . . . - - 9 . | 7 . 9 . 12 . . . | 11 . . . - - - - | 10 . . 12 14 . . 16 | 13 . . . 11 . 9 . | 8 . 10 . 12 . 9 . | 7 . . . - - - -'),arp:[0,-1,-1,4,7,-1,9,-1]},
    event:{title:'霧中密語',bpm:68,bar:6,theme:'reed',pick:'lute',roots:[1,5,1,2,3,1,4,4],
      line:row('8 . - 10 12 15 | 16 . 14 12 . . | - 12 10 8 . 6 | 9 . . - - - | 10 . - 12 . 14 | 15 . 12 10 . 8 | 11 . 13 15 . . | - - - 8 11 13'),arp:[0,-1,7,-1,9,-1]},
    shop:{title:'銅錢與琴弦',bpm:108,bar:6,theme:'lute',pick:'keys',roots:[0,5,1,4,2,5,1,4],
      line:row('11 9 7 - 9 11 | 12 . 9 7 . - | 8 10 12 - 10 8 | 6 . 8 11 . - | 9 11 13 - 16 13 | 12 . 9 7 9 12 | 15 . 12 10 8 10 | 11 . - 8 6 -'),arp:[0,-1,7,4,-1,7]},
    loot:{title:'金葉',bpm:94,bar:8,theme:'bell',pick:'harp',roots:[0,3,0,4,5,3,4,0],
      line:row('14 . 16 18 21 . . . | - - 19 17 14 . . . | 16 . 14 . 11 . 9 . | 11 . . . - - - - | 12 . 14 16 19 . . . | 17 . 14 . 12 . 10 . | 11 . 13 . 15 . 13 . | 14 . . . - - - -'),arp:[0,4,7,9,11,-1,7,-1]},
    won:{title:'始源總譜',bpm:88,bar:8,theme:'horn',pick:'keys',roots:[0,4,5,3,0,1,4,0],
      line:row('14 . 16 18 21 . . 19 | 18 . . 15 13 . 11 . | 12 . 14 16 19 . . 16 | 17 . 14 12 . . - - | 14 . . 16 18 . . 21 | 22 . 19 17 . . 15 . | 18 . 15 13 . . 11 . | 14 . . . . . - -'),arp:[0,4,7,9,11,9,7,4]},
    lost:{title:'斷弦',bpm:49,bar:8,theme:'cello',pick:'harp',roots:[5,2,3,1,5,4,5,5],
      line:row('9 . . 7 5 . . . | 4 . . 6 9 . . . | 7 . . 5 3 . . . | 1 . . . - - - - | 5 . . 7 9 . . . | 8 . . 6 4 . . . | 5 . . . - - - - | - - - - - - - -'),arp:[0,-1,4,-1,-1,7,-1,-1]}
  }
  // The bosses answer the call, rather than only replaying a louder battle cue.
  const answers=[
    row('9 . 12 . 11 9 7 . | 10 . . 7 5 . 3 - | 7 . 11 . 14 11 9 . | 8 . . 6 4 . - -'),
    row('8 5 1 8 . 10 12 . | 8 5 1 8 . 12 10 . | 10 7 3 10 . 12 14 . | 11 . 8 6 . 4 6 8'),
    row('14 . . 16 18 21 | 18 . . 15 . 13 | 12 . 14 16 . 19 | 20 . 18 16 . 13'),
    row('12 12 - 9 5 . 9 12 | 10 10 - 7 3 . 7 10 | 8 8 - 5 1 . 5 8 | 11 . 8 6 4 . 8 11')
  ]
  let current=null, state={phase:'battle',act:0,type:'fight',turn:1,face:0,danger:false}
  function scene(next={},time=ctx.currentTime){
    state={...state,...next}
    state.act=clamp(state.act|0,0,3)
    const {act,phase,type}=state
    const cue=locations[phase]||acts[act], combat=cue===acts[act]
    const boss=combat&&type==='boss',elite=combat&&type==='elite'
    const id=[act,cue.title,boss,elite].join('/')
    bg.gain.setTargetAtTime(volume(state.volume,.74),time,.045)
    touch.gain.setTargetAtTime(volume(state.sfx,.85),time,.04)
    if(current?.id===id)return
    if(current){
      current.bus.gain.cancelScheduledValues(time)
      current.bus.gain.setTargetAtTime(0,time,.13)
    }
    const stem=gain(.0001,focus)
    stem.gain.setTargetAtTime(combat?1:.91,time,.14)
    const bpm=cue.bpm+(boss?(act===2?20:12):elite?7:0)
    current={id,cue,combat,boss,elite,bus:stem,act,index:0,next:time+.035,dt:30/bpm}
    if(boss)strike(stem,'plate',roots[act],time+.035,.33,0,3.3)
    else if(phase==='rest'||phase==='map')wash(stem,time+.04,2.45,.061,400,-.25,.7,1250)
  }
  function beat(c){
    const {cue,combat,boss,elite,act:a,bus:out,dt,index}=c
    const {bar,roots:progression,arp,line,theme,kit}=cue
    const p=index%bar, measure=Math.floor(index/bar), r=progression[measure%progression.length]
    const wave=Math.floor(measure/4)%4, pass=Math.floor(measure/line.length)%4
    const weight=1+((measure%4===2)?.05:0)+(.031*Math.sin(index*91.31))
    const phase=state.phase, reaction=phase==='reaction'
    const charged=combat&&(boss||elite||state.danger||reaction)
    const stressed=charged||combat&&state.turn>2
    const t=c.next+(p===0?0:phase==='shop'&&p%3===2?.017:Math.sin(index*57.13)*.005)
    const tone=d=>midi(a,d)
    const low=d=>{let n=tone(d-7);return n<34?n+12:n}
    const play=(kind,n,v,pan=0,span=2.5,delay=0)=>strike(out,kind,n,t+delay,v*weight,pan,span)
    const drum=(kind,rate,v,pan=0,delay=0)=>play(kind,rate,v,pan,2.4,delay)
    const hold=(kind,n,v,pan=0,len=1,delay=0)=>sustain(out,kind,n,t+delay,dt*len,v*weight,pan)
    const strikeLead=phase==='map'||phase==='shop'||phase==='loot'
    const variation=pass%2!==0
    // The bass moves at half speed under sparse cues. The cello joins the drum
    // on the second half of each stressed bar. Widely voiced strings stay soft.
    if(p===0){
      hold('cello',low(r),combat?.151:.118,-.09,bar*(combat?.84:.94))
      const acoustic=phase==='rest'||phase==='lost'||phase==='event'
      hold('bow',tone(r+4),acoustic?.036:.046,.36,bar*.94)
      if(!acoustic||measure%2===0)hold('bow',tone(r+9),.033,-.53,bar*.87,.049)
      if(combat||phase==='map'||phase==='won')play('harp',low(r),.17,-.1,dt*bar)
      if(phase==='won'||(boss&&measure%4===0))hold('horn',tone(r),.10,-.32,bar*.86)
      if((wave===2||boss)&&measure%4===0&&combat)play('plate',tone(r),.16,.19)
      if((phase==='rest'||phase==='event'||kit===2)&&measure%2===1)wash(out,t,3.1,.041,440,.59,1.2,1190)
    }
    if(p===bar/2&&stressed)hold('cello',low(r)+7,.12,.13,bar*.39)
    const ar=arp[p]
    if(ar>=0&&(!reaction||p%2===0)){
      const embellish=(variation&&p===bar-1&&ar===7)?4:0
      play(cue.pick,tone(r+ar+embellish),(.146+(p===0?.029:0))*(strikeLead?.76:1),-.32,dt*5)
    }
    // B section changes the orchestration, then admits the answering voice.
    const answer=boss&&(measure%8<4)
    const tune=answer?answers[a][measure%4]:line[measure%line.length]
    const detail=tune[p]
    const quiet=wave===3&&measure%4===3&&!boss
    if(detail&&!reaction){
      const [d,duration]=detail
      const accent=(p===0?1.04:.96)*(quiet?.76:1)
      const field=phase==='map'&&state.traveller
      const lead=field?['lute','keys','flute','lute'][a]:answer?['horn','cello','reed','horn'][a]:theme
      const wait=dt*duration
      if(field&&lead==='flute'){
        hold('flute',tone(d),accent*.105,.2,duration*.87)
      }else if(strikeLead||variation&&measure%8===6){
        play(field?lead:strikeLead?theme:'harp',tone(d),accent*(theme==='bell'?.123:.24),.18,wait+.6)
      }else{
        const graced=duration>=2&&p===0&&measure%4===2&&lead==='flute'
        if(graced)hold(lead,tone(d-1),.065,.12,.21)
        hold(lead,tone(d),accent*(lead==='horn'?.117:.137),.115,duration*.92,graced?.063:0)
      }
      if((wave===2||charged||phase==='won')&&duration>=2){
        const doubled=tone(d)+(a===2||a===3?12:-12)
        play('keys',doubled,.124,.37,.95,.032)
      }
    }
    if(variation&&measure%4===3&&p===bar-2)play('bell',tone(r+14),.052,.45,1.8)
    if(combat){
      // Distinct ostinati: a heartbeat and wooden response, 3+3+2, a swaying
      // six-eight tide, or a double-drum procession. Heavier foes add offbeats.
      if(kit===0){
        if(p===0||p===4)drum('boom',p===0?1:1.09,p===0?.28:.19)
        if(p===3||p===7)drum('wood',p===3?1.23:.92,.087,.47)
        if(p===6&&measure%2)drum('skin',.92,.12,-.45)
      }else if(kit===1){
        if([0,3,6].includes(p)){
          drum('skin',p===3?1.18:.87,.25,p===3?.32:-.29)
          drum('wood',p===3?.91:1.13,.104,.37,.012)
        }
        if(p===0)drum('boom',.88,.33)
        if(p===7&&measure%2===1)drum('skin',1.5,.136,-.45)
      }else if(kit===2){
        if(p===0)drum('boom',1.09,.21)
        if(p===3)play('bell',tone(r+11),.063,.59,1.8)
        if(p===5)wash(out,t,.55,.043,3500,-.51,.15,1110)
      }else{
        if([0,3,4,6].includes(p))drum('boom',p===3?1.19:.92,p===0?.329:.219)
        if([2,5,7].includes(p))drum('skin',p===2?.95:1.4,p===5?.13:.18,p===2?.25:-.29)
        if(p%2)wash(out,t,.132,.075,4500,.46,.012)
      }
      if(stressed&&p%2===0)play('lute',tone(r+(p===2?4:0)),.14,.29,.24)
      if(charged&&[0,bar/2].includes(p)){
        drum('boom',.83,.19)
        drum('skin',.75,.115,-.26,.105)
      }
      if(boss&&p===bar-1&&measure%2){
        drum('skin',1.17,.165,-.35)
        drum('skin',1.25,.129,.23,dt*.5)
      }
      if(reaction){
        if(p%2===0)hold('cello',low(r),.14,.17,1.28)
        else wash(out,t,.27,.095,180,.35,.056,535)
      }
    }else if(phase==='shop'||phase==='map'){
      if(phase==='map'&&state.traveller){
        if(a===0&&p===3)drum('wood',.8,.065,.36)
        if(a===1&&(p===0||p===3))drum('wood',p===0?.91:1.23,.093,p===0?-.24:.27)
        if(a===2&&!p&&measure%2===0)wash(out,t,2.92,.049,520,.35,1.05,1370)
        if(a===3&&(p===0||p===3||p===5))drum('skin',p===3?1.18:.87,p===0?.17:.11,p===3?.26:-.21)
      }else{
        if(!p)drum('skin',.96,.146,-.19)
        if(p===3)drum('wood',phase==='shop'?1.3:.74,.07,.43)
      }
    }else if(phase==='won'&&p===0)drum('boom',.92,.27)
  }
  function advance(until){
    if(!current)return
    const c=current
    // Throttled tabs may skip ticks. Never dump a missed bar on the listener.
    if(c.next<ctx.currentTime-.012){
      const missed=Math.ceil((ctx.currentTime-c.next)/c.dt)
      c.next+=missed*c.dt;c.index+=missed
    }
    while(c.next<until){beat(c);c.index++;c.next+=c.dt}
  }
  function duck(t,len,factor=.4){
    focus.gain.cancelScheduledValues(t)
    focus.gain.setTargetAtTime(factor,t,.022)
    focus.gain.setTargetAtTime(1,t+len,.17)
  }
  function chord(rank,t=ctx.currentTime,loud=false){
    const degree=(Math.max(1,rank)-1)%7
    const part=[0,2,4]
    if(degree===4)part.push(6)
    const pick=state.traveller?['lute','keys','harp'][state.face]:['keys','harp','lute'][state.face]||'keys'
    if(state.traveller){
      // Keep the harmony audible even for the unpitched drum.
      if(state.face===1){
        strike(touch,'skin',.86+.066*(degree%4),t,loud?.24:.136,-.22,.37)
        if(loud)strike(touch,'wood',1.21,t+.064,.091,.19,.15)
      }else if(state.face===2){
        sustain(touch,'flute',midi(state.act,degree+7),t+.016,loud?.167:.27,loud?.13:.086,.26)
      }else strike(touch,'lute',midi(state.act,degree+7),t+.063,loud?.17:.095,-.1,.42)
    }
    part.forEach((step,i)=>{
      const n=midi(state.act,degree+step)
      strike(touch,pick,n,t+.015*i,loud?.233:.162,(i-1)*.23,loud?1.09:.64)
      if(loud&&i===0)strike(touch,'bell',n+12,t+.048,.082,.14,1.05)
    })
    if(!loud)duck(t,.135,.69)
  }
  function play(cards,p,t=ctx.currentTime){
    const ordered=arrangeSagaCards(cards,p)
    duck(t,ordered.length*.18+.15,.36)
    ordered.forEach((c,i)=>chord(c.r,t+.18*i,true))
    if(p?.cadence&&ordered.length){
      const degree=(ordered.at(-1).r-1)%7
      ;[0,2,4,7].forEach((n,i)=>strike(touch,'harp',midi(state.act,7+degree+n),t+ordered.length*.18+i*.053,.152,-.2+i*.16,1.03))
    }
  }
  function fx(kind,t=ctx.currentTime){
    const out=touch,a=state.act
    const hit=(k,n,v,d=0,pan=0,len=2.2)=>strike(out,k,n,t+d,v,pan,len)
    const hiss=(duration,volume,from,to,d=0,attack=.03,pan=0)=>wash(out,t+d,duration,volume,from,pan,attack,to)
    const glide=(from,to,dur,v,d=0,pan=0)=>sweep(out,t+d,from,to,dur,v,pan)
    const arp=(notes,part,volume,step,start=0)=>notes.forEach((n,i)=>hit(part,midi(a,n),volume,start+step*i,-.28+.49*i/notes.length,1.12))
    if(['hit','hurt','break','counter','combo'].includes(kind))duck(t,.22,.34)
    switch(kind){
      case 'step':
        hiss(.086,.046,710,180,0,.012,-.08)
        hit('wood',.63,.036,.016,.05,.09)
        break
      case 'rustle':
        hiss(.18,.15,2400,990,0,.039,-.23)
        hiss(.24,.101,3200,1150,.095,.045,.29)
        break
      case 'cast':
        hiss(.4,.27,340,4800,0,.178,-.3)
        glide(190,640,.36,.086,0,-.28)
        hit('lute',midi(a,4),.2,0,-.42,.35)
        break
      case 'hit':
        hit('boom',1.05,.56,0,.28);hit('skin',.78,.34,.013,.39)
        hiss(.32,.4,6100,605,0,.004,.35)
        glide(220,43,.32,.35,.008,.27)
        hit('plate',midi(a,4),.149,.031,.4,1.15)
        break
      case 'incoming':
        hiss(.65,.39,170,2800,0,.32,.41)
        glide(83,194,.53,.157,0,.33)
        sustain(out,'cello',midi(a,-1),t,.54,.21,.45,-137)
        hit('skin',.78,.25,0,.3);hit('skin',.79,.21,.114,.26)
        break
      case 'hurt':
        hit('boom',.76,.64,0,-.28)
        hit('skin',.8,.29,.006,-.4)
        glide(159,32,.54,.40,0,-.35)
        hiss(.37,.41,3500,216,0,.006,-.37)
        sustain(out,'cello',midi(a,1),t+.018,.36,.17,-.43,-348)
        break
      case 'block':
        hit('skin',1.23,.32,0,-.4)
        hit('plate',midi(a,7),.3,0,-.24,1.25)
        hiss(.22,.24,7200,1800,0,.005,-.36)
        arp([11,14,18],'bell',.14,.042,.027)
        break
      case 'heal':
        hiss(.96,.079,590,2620,0,.26,-.24)
        arp([7,11,14,16],'harp',.162,.084)
        hit('bell',midi(a,18),.112,.32,.35,1.88)
        break
      case 'counter':
        hit('skin',1,.41,0,-.4)
        hit('plate',midi(a,4),.31,.028,-.23)
        arp([4,8,11,14,16,18],'lute',.211,.035)
        hiss(.38,.36,670,5600,0,.11)
        hit('boom',1.12,.48,.194,.4)
        break
      case 'break':
        hit('plate',midi(a,1),.36,.01,.32)
        glide(623,94,.41,.182)
        for(let i=0;i<5;i++)hiss(.17,.23,6500,2200,i*.047,.003,i*.15)
        arp([19,16,12,9,5],'keys',.158,.056)
        break
      case 'combo':
        arp([7,9,11,14,16,18,21],'harp',.171,.062)
        hit('bell',midi(a,21),.17,.389,.3,1.6)
        break
      case 'swap':
        for(let i=0;i<4;i++)hiss(.124,.092,2610,710,.045*i,.014,.21*i-.3)
        hit('wood',1.56,.104,.185,.28)
        break
      case 'coin':
        arp([11,16,18],'bell',.155,.079)
        break
    }
  }
  function signal(won,t=ctx.currentTime){
    duck(t,.34,.58)
    const line=won?[7,9,11,14,16,18,21]:[12,11,9,5]
    line.forEach((d,i)=>strike(touch,won?'keys':'harp',midi(state.act,d),t+i*(won?.085:.205),.196,(i%3-1)*.23,1.6))
    if(won)strike(touch,'bell',midi(state.act,14),t+.5,.148,.11)
    else strike(touch,'plate',midi(state.act,-2),t+.16,.19,-.11,2.1)
  }
  function tone(n,delay=0,length=.71,vol=.155){
    strike(touch,'harp',n,ctx.currentTime+delay,vol,0,length)
  }
  function mute(off,t=ctx.currentTime){
    master.gain.cancelScheduledValues(t)
    master.gain.setTargetAtTime(off?0:.94,t,.022)
  }
  return {scene,advance,fx,chord,play,signal,tone,mute}
}

function arrangeSagaCards(cards,p){
  const list=cards.slice()
  if(!p?.cadence)return list
  const take=degree=>{
    const j=list.findIndex(c=>(c.r-1)%7===degree)
    return j<0?[]:list.splice(j,1)
  }
  const dominant=take(4)
  const resolution=p.cadence==='完全終止'?take(0):p.cadence==='阻礙進行'?take(5):[]
  return [...list,...dominant,...resolution]
}
const Music = (()=>{
  let ctx=null, orchestra=null, timer=0, suspendTimer=0, on=false, failed=false
  let wanted={phase:'battle',act:0,face:0}
  function sync(){
    if(!ctx||!orchestra||!on||document.hidden)return
    orchestra.advance(ctx.currentTime+.245)
  }
  function refresh(){
    clearTimeout(suspendTimer)
    clearInterval(timer)
    if(!orchestra)return
    if(!on||document.hidden){
      orchestra.mute(true)
      suspendTimer=setTimeout(()=>{
        if(!on||document.hidden)ctx.suspend().catch(()=>{})
      },145)
      return
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    orchestra.mute(false)
    orchestra.scene(wanted)
    sync()
    timer=setInterval(sync,51)
  }
  function enable(active,act=0,face=0){
    const first=!!active&&!ctx
    const changed=!!active!==on
    on=!!active
    wanted={...wanted,act,face}
    if(first&&!failed){
      try{
        const C=window.AudioContext||window.webkitAudioContext
        if(!C)return
        ctx=new C()
        orchestra=createSagaScore(ctx)
      }catch(err){
        failed=true
        ctx?.close().catch(()=>{})
        ctx=null
        console.warn('音訊引擎未啟用',err)
        return
      }
    }
    if(first||changed||on&&ctx?.state==='suspended')refresh()
    else if(on&&orchestra)orchestra.scene(wanted)
  }
  function scene(params){
    wanted={...wanted,...params}
    if(on&&orchestra&&!document.hidden)orchestra.scene(wanted)
  }
  function perform(key,...args){
    if(on&&orchestra&&!document.hidden)orchestra[key](...args)
  }
  document.addEventListener('visibilitychange',refresh)
  return {
    enable,scene,arrange:arrangeSagaCards,
    chord:(r,d=0,loud=false)=>perform('chord',r,(ctx?.currentTime||0)+d,loud),
    tone:(...args)=>perform('tone',...args),
    play:(cards,p)=>perform('play',cards,p),
    signal:win=>perform('signal',win),
    fx:kind=>perform('fx',kind)
  }
})()
