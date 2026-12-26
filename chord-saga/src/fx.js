/* Chord SAGA · instrumental light trails, defensive seals and impact choreography.
   All artwork is drawn from paths at scene resolution. Calls are safe across remounts. */
window.BattleFX = (() => {
  'use strict'
  const tau = Math.PI * 2
  const gold = '#ffc257', frost = '#8dffeb', coral = '#ff5833', white = '#fff8cc'
  const clamp = t => Math.max(0,Math.min(1,t))
  const span = (t,a,b) => clamp((t-a)/(b-a))
  const ease = t => 1-(1-t)**3
  const arc = t => Math.sin(Math.PI*clamp(t))
  const fraction = x => x-Math.floor(x)
  const noise = i => fraction(Math.sin(i*63.73+8.133)*37691.521)
  let running

  function clear(){running?.finish()}
  function mount(quiet){
    clear()
    const host = document.querySelector('.scene #fx')
    if(!host) return
    const scene = host.closest('.scene')
    const layer = document.createElement('div')
    layer.className = 'sfx-layer'+(quiet?' sfx-quiet':'')
    layer.setAttribute('aria-hidden','true')
    const canvas = document.createElement('canvas')
    canvas.className = 'sfx-canvas'
    layer.append(canvas)
    host.append(layer)
    const ctx = canvas.getContext('2d')
    const a = {scene,host,layer,ctx,quiet,animations:[],finished:false}
    function measure(){
      const w = host.clientWidth || scene.clientWidth || 1
      const h = host.clientHeight || scene.clientHeight || 1
      const ratio = Math.min(window.devicePixelRatio||1,2,Math.sqrt(2550000/(w*h)))
      canvas.width = Math.round(w*ratio)
      canvas.height = Math.round(h*ratio)
      ctx?.setTransform(ratio,0,0,ratio,0,0)
      Object.assign(a,{w,h,u:Math.min(h,w*.58),lx:w*.226,rx:w*.778,y:h*.50})
    }
    measure()
    a.measure = measure
    a.finish = ()=>{
      if(a.finished)return
      a.finished=true
      cancelAnimationFrame(a.frame)
      clearTimeout(a.fallback)
      a.observer?.disconnect()
      for(const motion of a.animations)motion.cancel()
      layer.remove()
      if(running===a) running=null
      a.resolve?.()
    }
    running = a
    return a
  }
  function motion(a,node,frames,ms){
    if(a.quiet||!node?.animate)return
    const m = node.animate(frames,{duration:ms,easing:'linear',fill:'forwards'})
    a.animations.push(m)
  }
  function number(a,x,y,tint,label,amount,minor=false,ms=510){
    const el = document.createElement('div')
    el.className = 'sfx-amount sfx-'+tint+(minor?' sfx-minor':'')
    el.style.setProperty('--x',x+'%')
    el.style.setProperty('--y',y+'%')
    if(label){
      const title = document.createElement('small')
      title.textContent = label
      el.append(title)
    }
    const n = document.createElement('strong')
    n.textContent = amount
    el.append(n)
    a.layer.append(el)
    motion(a,el,[
      {opacity:.7, translate:'0 8px',scale:'.62'},
      {opacity:1,translate:'0 0',scale:'1.13',offset:.16},
      {opacity:1,translate:'0 -4px',scale:'1',offset:.34},
      {opacity:1,translate:'0 -9px',scale:'1',offset:.78},
      {opacity:0,translate:'0 -18px',scale:'.96'}
    ],ms)
  }
  function recoil(a,right,hard){
    const dir = right?1:-1
    const d = Math.min(16,a.u*.035)*(hard?1:.65)
    const move = (x,y)=>({translate:(dir*x*d)+'px '+(y*d)+'px'})
    const target = a.scene.querySelector(right?'.actor.foe':'.actor.bard')
    const stagger=hard?67:36
    motion(a,target,[move(0,0),{...move(.21,-.01),offset:.045},{...move(.21,-.01),offset:stagger/295},
      {...move(1.25,-.26),offset:.38},move(.59,.04),move(.14,-.03),move(0,0)],295)
    const art=target?.querySelector('img')
    const glow=right?'#f7cf7e':'#e04921'
    motion(a,art,[{filter:'brightness(1)'},{filter:'brightness(2.1) sepia(.42) drop-shadow(0 0 7px '+glow+')',offset:.1},
      {filter:'brightness(1.47) drop-shadow(0 0 4px '+glow+')',offset:.34},{filter:'brightness(1)'}],hard?228:166)
    const back = a.scene.querySelector('.backdrop')
    const shake = [move(0,0),move(-.31,-.12),move(.2,.12),move(-.13,.03),move(.06,-.06),move(0,0)]
    motion(a,back,shake.map((f,i)=>({...f,scale:i===0||i===5?'1':'1.022'})),205)
  }
  function glow(c,x,y,r,color,alpha=1,aspect=1){
    if(r<=0||alpha<=0)return
    c.save()
    c.translate(x,y)
    c.scale(1,aspect)
    const grad = c.createRadialGradient(0,0,0,0,0,r)
    grad.addColorStop(0,color)
    grad.addColorStop(.24,color+'90')
    grad.addColorStop(.56,color+'35')
    grad.addColorStop(1,color+'00')
    c.globalAlpha *= clamp(alpha)
    c.fillStyle=grad
    c.fillRect(-r,-r,2*r,2*r)
    c.restore()
  }
  function line(c,points,col,width=1,alpha=1,close=false){
    if(alpha<=0||!points.length)return
    c.save()
    c.strokeStyle=col
    c.lineWidth=width
    c.lineJoin='round'
    c.lineCap='round'
    c.globalAlpha*=clamp(alpha)
    c.beginPath()
    c.moveTo(...points[0])
    for(let i=1;i<points.length;i++)c.lineTo(...points[i])
    if(close)c.closePath()
    c.stroke()
    c.restore()
  }
  function orbit(c,x,y,r,col,width,alpha,start=0,end=tau){
    if(alpha<=0||r<=0)return
    c.save()
    c.beginPath()
    c.arc(x,y,r,start,end)
    c.globalAlpha*=clamp(alpha)
    c.lineWidth=width
    c.strokeStyle=col
    c.stroke()
    c.restore()
  }
  function star(c,x,y,r,tint,alpha=1,rot=0){
    if(r<.2||alpha<=0)return
    c.save()
    c.translate(x,y)
    c.rotate(rot)
    c.scale(r,r)
    c.globalAlpha*=clamp(alpha)
    c.fillStyle=tint
    c.beginPath()
    c.moveTo(0,-1)
    c.bezierCurveTo(.028,-.11,.044,-.04,.73,0)
    c.bezierCurveTo(.044,.04,.028,.11,0,1)
    c.bezierCurveTo(-.028,.11,-.044,.04,-.73,0)
    c.bezierCurveTo(-.044,-.04,-.028,-.11,0,-1)
    c.fill()
    c.restore()
  }
  function note(c,x,y,r,angle,col,alpha){
    if(alpha<=0)return
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(r,r)
    c.globalAlpha *= clamp(alpha)
    c.fillStyle=col
    c.beginPath()
    c.ellipse(-.18,.38,.30,.185,-.4,0,tau)
    c.fill()
    c.beginPath()
    c.moveTo(0,.35)
    c.lineTo(0,-.72)
    c.lineTo(.091,-.72)
    c.bezierCurveTo(.13,-.46,.66,-.46,.36,-.012)
    c.bezierCurveTo(.48,-.33,.15,-.3,.091,-.41)
    c.lineTo(.091,.35)
    c.fill()
    c.restore()
  }
  // A rotating, openwork bronze compass appears in the wavefront on strong hits.
  function rosette(c,x,y,r,col,alpha,rotation){
    if(alpha<=0||r<1)return
    c.save()
    c.translate(x,y)
    c.rotate(rotation)
    c.globalAlpha*=clamp(alpha)
    orbit(c,0,0,r,col,1.2,.8)
    orbit(c,0,0,.96*r,col,.65,.82)
    orbit(c,0,0,.72*r,col,.9,.9)
    for(let j=0;j<12;j++){
      c.rotate(tau/12)
      line(c,[[0,-r*1.09],[.066*r,-r*.88],[0,-r*.73],[-.066*r,-r*.88]],col,.9,.92,true)
      line(c,[[0,-r*.96],[0,-r*.8]],col,1,.65)
      orbit(c,r*.19,-r*.71,r*.078,col,.8,.85)
      orbit(c,0,-r*.42,r*.28,col,1,.44)
    }
    c.restore()
  }
  function burst(a,x,y,t,col,strong=false){
    if(t<0||t>=1)return
    const {ctx:c,u} = a
    const size = u*(strong?.51:.37)
    const freedom = ease(t)
    const fade = (1-t)**1.5
    glow(c,x,y,size*(.56+t),col,.69*fade)
    glow(c,x,y,size*.35*(1-t),white,.51*fade)
    glow(c,x,y,size*1.57,col,.81*fade,.041)
    glow(c,x,y,size*1.36,white,fade,.011)
    const outer = size*(.18+freedom*.81)
    orbit(c,x,y,outer,col,Math.max(.7,u*.008*fade),fade)
    orbit(c,x,y,outer*.92,white,.85,fade*.75)
    if(strong)rosette(c,x,y,size*(.28+freedom*.56),white,.8*fade,.12+.35*freedom)
    for(let j=0;j<(strong?52:31);j++){
      const v=noise(j+104)
      const theta=noise(j+20)*tau
      const dist=size*(.06+freedom*(v+.42))
      const tail=(.015+noise(j+38)**3*.31)*size*fade
      const dx=Math.cos(theta),dy=Math.sin(theta)*.84
      const px=x+dist*dx,py=y+dist*dy+size*t*t*.31
      const tint=j%3===0?white:col
      const opacity=clamp(1.65-t*1.96)*(.53+.47*v)
      line(c,[[px-tail*dx,py-tail*dy],[px,py]],tint,Math.max(.65,u*.0043*v),opacity)
      if(j%3===0)star(c,px,py,size*(.024+.076*v)*fade,tint,opacity,.6*t)
    }
    star(c,x,y,size*.88*fade,white,.83*fade,.77+t*.26)
    star(c,x,y,size*.53*fade,white,.82*fade,.25)
  }
  // A staff made of five splines. Notes follow the local tangent, not the screen.
  function melody(a,from,to,t,strong=false){
    if(t<0||t>=1)return
    const {ctx:c,u,y} = a
    const head=span(t,.05,.64)**1.36
    const tail=(span(t,.32,1))**1.25
    const alpha=span(t,0,.09)*(1-span(t,.64,1))
    const gap=u*(strong?.022:.016)
    const shape=(q,n=0)=>{
      const up=Math.sin(q*Math.PI)
      const wave=.166*Math.sin(q*tau-.7+t*1.22)+.04
      return [from+(to-from)*q,y+u*(.085*(1-q)-up*wave)+gap*n*(.17+1.43*up)]
    }
    const [hx,hy]=shape(head)
    for(let i=-2;i<=2;i++){
      const path=[]
      for(let k=0;k<=44;k++)path.push(shape(tail+(head-tail)*k/44,i))
      const col=i<0?frost:gold
      line(c,path,col,u*.022,alpha*.065)
      line(c,path,col,u*.009,alpha*.27)
      line(c,path,i===0?white:col,Math.max(1.1,u*.0037),alpha*.98)
    }
    for(let j=0;j<11;j++){
      const q=(j+t*.92)/11
      if(q<tail||q>head)continue
      const n=[1,-1.5,0,-.5,1,2,0,-1,1,-1.5,0][j]
      const [px,py]=shape(q,n),[nx,ny]=shape(q+.012,n)
      const power=alpha*clamp((head-q)*13)*clamp((q-tail)*14)
      glow(c,px,py,u*.063,gold,.45*power)
      note(c,px,py-gap*1.2,u*.063,Math.atan2(ny-py,nx-px)*.58+.16,white,power)
    }
    for(let i=0;i<40;i++){
      const q=noise(i+80)
      if(q<tail||q>head)continue
      const [px,py]=shape(q,noise(i+200)*9-4.5)
      star(c,px,py+u*t*(noise(i)-.5)*.08,u*(.006+.017*noise(i+230)),i%2?frost:white,alpha*.9)
    }
    glow(c,hx,hy,u*(strong?.24:.16),frost,alpha)
    glow(c,hx,hy,u*.13,gold,alpha)
    star(c,hx,hy,u*.145,white,alpha,.65)
    glow(c,hx,hy,u*.4,white,.82*alpha,.03)
  }
  // The angular red voice is intentionally visually distinct from the bard’s curves.
  function lightning(a,from,to,t,heavy){
    if(t<0||t>=1)return
    const {ctx:c,y,u} = a
    const head=span(t,.12,.72)**1.25
    const tail=span(t,.54,.98)**1.32
    const opacity=span(t,0,.17)*(1-span(t,.7,1))
    const flicker=Math.floor(t*9)
    const point=(q,rnd)=>[from+q*(to-from),y-u*(.13*Math.sin(q*Math.PI)+.042*Math.sin(q*tau*2))+
      u*Math.sin(q*Math.PI)*(.5-noise(rnd+flicker*129))*(heavy?.19:.12)]
    for(let j=0;j<(heavy?4:2);j++){
      const path=[point(tail,0)]
      for(let k=1;k<=29;k++){
        const q=k/30
        if(q<=tail||q>=head)continue
        const pt=point(q,k+64*j)
        path.push(pt)
        if(j===0&&k%5===1){
          const [x,z]=pt,d=k%2===0?-1:1
          line(c,[[x,z],[x+u*.088,z+d*u*.035],[x+u*.069,z+d*u*.057],[x+u*.19,z+d*u*.13]],coral,1.7,.94*opacity)
        }
      }
      path.push(point(head,0))
      line(c,path,'#d42d1b',u*(j?.023:.08),opacity*(j?.12:.21))
      line(c,path,coral,u*(j?.005:.025),opacity*(j?.65:.87))
      line(c,path,j?'#ff9872':'#fff1c3',Math.max(.81,u*(j?.002:.008)),opacity)
    }
    const [px,py]=point(head,0)
    glow(c,px,py,u*(heavy?.31:.23),coral,opacity)
    star(c,px,py,u*.14,white,opacity,1.19)
  }
  function recover(a,x,y,t){
    if(t<0||t>=1)return
    const {ctx:c,u}=a
    const alpha=arc(t)
    glow(c,x,y,u*.39,'#5effa3',alpha*.5)
    for(let k=0;k<2;k++){
      c.save()
      c.translate(x,y+u*(.24-t*.36))
      c.scale(1,.22)
      orbit(c,0,0,u*(.14+.12*alpha),'#aaffbc',4,alpha*.88,t*tau+k*Math.PI,t*tau+2+k*Math.PI)
      c.restore()
    }
    for(let j=0;j<26;j++){
      const q=fraction(noise(j+12)+t*.62)
      const px=x+u*((noise(j+30)-.5)*.53+.046*Math.sin(j+t*tau))
      const py=y+u*(.37-q*.8)
      const opacity=alpha*arc(q)
      line(c,[[px,py],[px,py+u*.097]],'#8dfbaa',.8,opacity*.53)
      star(c,px,py,u*(.008+.028*noise(j)),white,opacity)
    }
  }
  function guard(a,x,y,t,perfect){
    if(t<0||t>=1)return
    const {ctx:c,u}=a
    const k=span(t,0,.31),r=u*(.222+.095*ease(k))
    const alpha=ease(k)*(1-span(t,.64,1))
    c.save()
    c.translate(x,y)
    c.rotate(.077)
    c.scale(.54,1)
    const screen=c.createRadialGradient(0,0,0,0,0,r)
    screen.addColorStop(0,'#0925310a')
    screen.addColorStop(.68,'#17cec24a')
    screen.addColorStop(1,'#54ffc4a8')
    c.globalAlpha*=alpha
    c.fillStyle=screen
    c.beginPath()
    c.arc(0,0,r,0,tau);c.fill()
    rosette(c,0,0,r,frost,.91,.13+t*.22)
    orbit(c,0,0,r*1.04,frost,4,.85,-1.5,1.72)
    for(let i=0;i<3;i++)orbit(c,0,0,r*(1.07+.046*i),frost,1,.61,-1.1-i*.19,1.2+i*.2)
    if(perfect)rosette(c,0,0,r*.66,white,.85,-t*.56)
    for(let i=0;i<8;i++)star(c,r*Math.cos(i*tau/8),r*Math.sin(i*tau/8),r*.11,white,.88)
    c.restore()
    glow(c,x+r*.54,y,u*.29,frost,.9*alpha)
    glow(c,x+r*.54,y,u*.19,white,.61*alpha,.036)
  }
  function warn({heavy=false,reduced=false,kind='attack'}={}){
    const a=mount(reduced)
    if(!a)return
    a.layer.classList.add('sfx-watch')
    if(heavy)a.layer.classList.add('sfx-heavy')
    function draw(){
      if(a.finished||!a.ctx)return
      const {ctx:c,rx:x,y,u,w,h}=a
      c.clearRect(0,0,w,h)
      const r=u*(heavy?.33:.26)
      const color=kind==='heal'?'#a0ffbb':kind==='interrupt'?frost:heavy?coral:'#ff9862'
      glow(c,x,y,r*1.35,color,.16)
      for(const d of [0,Math.PI]){
        orbit(c,x,y,r,color,1.35,.83,-.60+d,.60+d)
        orbit(c,x,y,r*1.04,color,.7,.66,-.44+d,.44+d)
        for(let k=-3;k<=3;k++){
          const angle=d+k*.15
          const pt=q=>[x+Math.cos(angle)*r*q,y+Math.sin(angle)*r*q]
          line(c,[pt(1),pt(k===0?1.13:1.055)],color,1,.84)
        }
      }
      for(let j=0;j<(heavy?24:9);j++){
        const angle=noise(j+85)*tau
        const d=r*(.87+noise(j)*.45)
        star(c,x+Math.cos(angle)*d,y+Math.sin(angle)*d,u*.012,color,.85)
      }
      const top=y-r*.91
      glow(c,x,top,r*.45,color,.58)
      for(let j=0;j<(heavy?2:1);j++){
        const z=top-j*r*.13
        line(c,[[x-r*.18,z-r*.09],[x,z],[x+r*.18,z-r*.09]],color,3.7,.95)
        line(c,[[x-r*.18,z-r*.09],[x,z],[x+r*.18,z-r*.09]],white,1,.95)
      }
    }
    draw()
    if(window.ResizeObserver){
      a.observer=new ResizeObserver(()=>{
        if(!a.layer.isConnected){a.finish();return}
        a.measure();draw()
      })
      a.observer.observe(a.host)
    }
  }
  function run(p,ms,prepare,events,draw){
    const a=mount(!!p.reduced||document.hidden)
    if(!a)return Promise.resolve()
    if(!a.ctx)a.quiet=true
    const duration=a.quiet?(p.fast?119:204):p.fast?Math.round(ms*.62):ms
    return new Promise(resolve=>{
      a.resolve=resolve
      const t0=performance.now()
      let i=0
      function step(now){
        if(a.finished)return
        if(!a.layer.isConnected){a.finish();return}
        const t=clamp((now-t0)/duration)
        while(i<events.length&&(t>=events[i][0]||a.quiet)){
          const [,apply]=events[i++]
          apply(a)
        }
        if(t>=1){a.finish();return}
        if(!a.quiet){
          a.ctx.clearRect(0,0,a.w,a.h)
          a.ctx.globalCompositeOperation='lighter'
          // Hold the leading contour very briefly on impact. Events stay on
          // wall time so the soundtrack and chosen response never repeat.
          const stop=events[0][0],hold=p.fast?.028:p.finale?.085:.049
          draw(a,t<stop?t:t<stop+hold?stop:stop+(t-stop-hold)*(1-stop)/(1-stop-hold))
        }
        a.frame=requestAnimationFrame(step)
      }
      if(!a.quiet)prepare(a)
      // A hidden tab may suspend requestAnimationFrame mid-turn. Never hold the game lock.
      a.fallback=setTimeout(()=>step(t0+duration+1),duration+90)
      step(t0)
    })
  }
  function impact(p,kind){
    try{p.onImpact?.(kind)}catch(error){console.error('BattleFX audio callback',error)}
  }
  const value=x=>Math.max(0,Number(x)||0)
  const palettes=['#72ffcf','#ff7645','#d39aff','#8cbdff','#4eedf6']
  function spell(a,p,from,to,t,strong){
    if(!Number.isInteger(p.maestro)){melody(a,from,to,t/.615,strong);return}
    const {ctx:c,u,y}=a
    const id=p.maestro,tint=palettes[id],amp=p.finale?1.15:1
    const head=span(t,.046,.394)**1.23
    const tail=span(t,.24,.76)**1.4
    const fade=span(t,.017,.093)*(1-span(t,.435,.79))
    const x=q=>from+(to-from)*q
    if(p.finale&&t<.77){
      const lift=arc(span(t,0,.77))
      rosette(c,(from+to)/2,y,u*(.18+ease(t)*.32),tint,lift*.72,t*.74)
      glow(c,(from+to)/2,y,u*.72,tint,lift*.26)
    }
    if(t<.76){
      if(id===0){
        // Two independent five-line voices, offset by half a wave.
        for(const voice of [-1,1]){
          const shape=(q,k)=>[x(q),y+u*(voice*.18*Math.sin(q*3*Math.PI)*Math.sin(q*Math.PI)+k*.013*(1-.75*q))+.04*u*(1-q)]
          const pathTint=voice===1?gold:tint
          for(let k=-2;k<=2;k++){
            const points=Array.from({length:47},(_,i)=>shape(tail+(head-tail)*i/46,k))
            line(c,points,pathTint,u*.015,fade*.14)
            line(c,points,k?pathTint:white,Math.max(1,u*.0037),fade*.84)
          }
          for(let j=1;j<9;j++){
            const q=(j+t*.86)/10
            if(q>=head||q<tail)continue
            const [hx,hy]=shape(q,j%3-1)
            note(c,hx,hy,u*.057,.15+voice*.19,pathTint,fade)
          }
        }
      }else if(id===1){
        // Brass shock fronts travel on a jagged hot core.
        for(let k=-1;k<=1;k++){
          const pts=[]
          for(let i=0;i<=31;i++){
            const q=tail+(head-tail)*i/31,jag=(noise(91+i*7+k*562)-.5)*.114
            const dy=(jag+k*.104)*Math.sin(q*Math.PI)
            pts.push([x(q),y+dy*u])
          }
          line(c,pts,tint,u*.045,.21*fade)
          line(c,pts,k?gold:white,u*(k?.005:.012),fade)
        }
        for(let j=0;j<4;j++){
          const q=head-.14*j
          if(q<=tail)continue
          c.save();c.translate(x(q),y);c.scale(.38,1)
          orbit(c,0,0,u*(.14+j*.024)*amp,j%2?gold:white,Math.max(1,u*.006),.82*fade,-1.95,1.95)
          c.restore()
        }
      }else if(id===2){
        // Each key follows its own ballistic arc before the last octave strike.
        const count=Math.max(2,p.voices||0)
        for(let k=0;k<count;k++){
          const h=clamp(head-k*.066+span(t,.394,.612)*k*.066),end=clamp(tail-k*.05)
          if(h<=0)continue
          const lane=(k-(count-1)/2)*.093
          const path=q=>[x(q),y+u*(lane*Math.sin(Math.PI*q)-.133*Math.sin(q*Math.PI*1.3)*(1-q))]
          const pts=Array.from({length:22},(_,i)=>path(end+(h-end)*i/21))
          line(c,pts,tint,u*.027,fade*.17);line(c,pts,k%2?tint:white,u*.005,fade)
          const [px,py]=path(h)
          star(c,px,py,u*.11,white,fade,.61)
          glow(c,px,py,u*.16,tint,fade*.87)
          for(let j=1;j<=10;j++){
            const q=j/11
            if(q<=end||q>=h)continue
            const [ax,ay]=path(q)
            c.save();c.translate(ax,ay);c.rotate(.26)
            c.globalAlpha=.7*fade;c.fillStyle=j%3===0?tint:white
            c.fillRect(-u*.014,-u*.039,u*.028,u*(j%3===0?.054:.082));c.restore()
          }
        }
      }else if(id===3){
        // Silver crescent with falling blue petals.
        const hx=x(head),hy=y-.12*u*Math.sin(head*Math.PI)
        for(let k=-2;k<=2;k++){
          const pts=[]
          for(let i=0;i<=36;i++){
            const q=tail+(head-tail)*i/36
            pts.push([x(q),y-u*Math.sin(q*Math.PI)*(.12+.022*k)])
          }
          line(c,pts,k===0?white:tint,u*(k===0?.008:.003),fade*.88)
        }
        const r=u*(.13+.045*Math.sin(t*8))*amp
        c.save();c.translate(hx,hy);c.rotate(-.55+t*1.2)
        c.beginPath();c.moveTo(0,-r)
        c.bezierCurveTo(1.28*r,-.4*r,1.23*r,.81*r,-.24*r,r)
        c.bezierCurveTo(.64*r,.51*r,.64*r,-.41*r,0,-r)
        c.globalAlpha=fade;c.fillStyle=white;c.fill();c.restore()
        glow(c,hx,hy,r*1.55,tint,fade*.76)
        for(let i=0;i<24;i++){
          const q=noise(i+311)
          if(q>head||q<tail)continue
          const px=x(q),py=y-u*.1*Math.sin(q*Math.PI)+u*(noise(i+214)-.5)*.35+u*t*.13
          c.save();c.globalAlpha=.78*fade;c.fillStyle=i%3?tint:white;c.beginPath()
          c.ellipse(px,py,u*.019,u*.007,i*t,0,tau);c.fill();c.restore()
        }
      }else{
        // Refracted strands curl into a breaking wave.
        const colors=['#72ffd4','#99b5ff','#ffe696','#55dcff']
        for(let k=0;k<8;k++){
          const pts=[]
          for(let j=0;j<=40;j++){
            const q=tail+(head-tail)*j/40
            const yy=Math.sin(q*7-7*t+k*.48)*Math.sin(q*Math.PI)*u*.178
            pts.push([x(q),y+yy])
          }
          line(c,pts,colors[k%4],u*.029,fade*.095);line(c,pts,colors[k%4],u*.004,fade*.84)
        }
        for(let j=0;j<28;j++){
          const q=noise(390+j)
          if(q>head||q<tail)continue
          const yy=y+u*(.29*Math.sin(q*7-7*t)*Math.sin(q*Math.PI)+noise(492+j)*.11)
          orbit(c,x(q),yy,u*(.005+.015*noise(712+j)),colors[j%4],1.33,.82*fade)
        }
      }
      glow(c,x(head),y,u*.22*amp,tint,fade*.83)
      star(c,x(head),y,u*.135*amp,white,fade,.67)
    }
    if(t>=.394){
      const q=span(t,.394,1)
      const speed=ease(q)
      if(id===2||id===0){
        const count=Math.min(id?4:3,Math.max(1,p.voices||0))
        for(let j=0;j<count;j++){
          const f=span(q,j*.092,j*.092+.42)
          const cx=to+u*(j%2?.07:-.08)
          const mark=[[cx-u*.155,y+(j%2?-1:1)*u*.2],[cx+u*.155,y+(j%2?1:-1)*u*.2]]
          line(c,mark,tint,u*.025,arc(f)*.53)
          line(c,mark,white,u*.006,arc(f))
        }
      }else if(id===1){
        for(let j=0;j<3;j++){
          const q1=span(q,j*.073,1)
          const h=u*ease(q1)*.49
          orbit(c,to,y,h,tint,u*.009,(1-q1)**2)
        }
      }else if(id===3){
        orbit(c,to,y,u*(.1+.25*speed),tint,1.7,(1-q)**1.5,-1.67+q,3.1+q)
      }else{
        for(let k=0;k<3;k++){
          c.save();c.translate(to,y+u*(.06+k*.06));c.scale(1,.2)
          orbit(c,0,0,u*(.1+.51*speed),tint,2.3,(1-q)**1.5);c.restore()
        }
      }
    }
  }
  function cast(p={}){
    const hit=value(p.hit), block=value(p.block), heal=value(p.heal)
    const strong=!!(p.kill||p.cadence||p.combo>=2||p.finale||p.crack)
    const ms=p.finale?876:strong?732:640
    const prepare=a=>{
      const d=Math.min(11,a.u*.04)
      motion(a,a.scene.querySelector('.actor.bard'),[
        {translate:'0 0'},{translate:-d*.36+'px 0'},{translate:d+'px -2px'},{translate:'0 0'}
      ],380)
    }
    const strike=a=>{
      if(hit){
        impact(p,'hit')
        recoil(a,true,strong)
        const label=p.kill?'擊破':p.crack?'擊中弱點':p.finale?'終奏':p.combo>=2?p.combo+' 連奏':''
        number(a,78,30,'gold',label,'−'+hit,false,ms*.60)
      }else impact(p,heal?'heal':'block')
      if(heal)number(a,22,block?48:34,'heal','回復','+'+heal,true,ms*.60)
      if(block)number(a,22,heal?24:32,'jade','護盾','+'+block,true,ms*.60)
    }
    return run(p,ms,prepare,[[.394,strike]],(a,t)=>{
      const {ctx:c,lx,rx,y,u}=a
      const from=lx+u*.14
      const pulse=arc(span(t,0,.45))
      glow(c,from,y+u*.09,u*.29,gold,pulse*.70)
      star(c,from,y+u*.09,u*.18,white,pulse,.19+t)
      if(strong)rosette(c,from,y+u*.09,u*(.09+.11*t),gold,pulse,t)
      if(hit){
        spell(a,p,from,rx,t,strong)
        burst(a,rx,y,(t-.394)/.606,palettes[p.maestro]||gold,strong)
      }
      if(heal)recover(a,lx,y,t)
      if(block){
        if(Number.isInteger(p.maestro)){
          // A reserve shield rises after the strike. A real parry, on the
          // enemy beat, uses the larger disc and the full reflection flare.
          c.save();c.globalAlpha=.78
          guard(a,lx+u*.234,y+u*.06,(t-.405)/.595,false)
          c.restore()
        }else guard(a,lx+u*.247,y,(t-.12)/.88,strong)
      }
    })
  }
  function enemy(p={}){
    const damage=value(p.damage),blocked=value(p.blocked),reflected=value(p.reflected)
    const foeHeal=value(p.enemyHeal??(p.kind==='heal'?p.heal:0))
    const selfHeal=value(p.enemyHeal!==undefined || p.kind!=='heal'?p.heal:0)
    const heavy=p.kind==='heavy',stop=p.kind==='interrupt',restore=p.kind==='heal'
    const deflect=!!(blocked||p.perfect||(!damage&&!stop&&!restore))
    const ms=stop?697:restore?689:reflected?1006:heavy?910:774
    const target=a=>a.lx+(deflect&&!damage?a.u*.39:0)
    const at=stop?.302:restore?.31:reflected?.356:.412
    const pursue=p.id==='pursue'||(restore&&reflected>0)
    const prepare=a=>{
      if(restore||stop)return
      const dir=Math.min(a.u*.066,23)
      motion(a,a.scene.querySelector('.actor.foe'),[
        {translate:'0 0'},{translate:dir*.32+'px -4px',offset:.36},
        {translate:-dir+'px 3px',offset:.63},{translate:'0 0'}
      ],ms*.57)
    }
    function strike(a){
      if(selfHeal)number(a,22,33,'heal','回復','+'+selfHeal,false,ms*.67)
      else if(p.id==='recover' && p.res)number(a,22,33,'jade','調息','共鳴 +'+value(p.res),true,ms*.67)
      if(restore&&!pursue){
        impact(p,'heal')
        if(foeHeal)number(a,78,33,'heal','修復','+'+foeHeal,false,ms*.67)
      }else if(stop||pursue){
        impact(p,'break')
        recoil(a,true,false)
        if(!reflected||!a.quiet)number(a,78,reflected?22:32,'jade','',restore?'阻止修復':'打斷',true,ms*(reflected?.34:.67))
      }else{
        if(damage){
          impact(p,'hurt')
          recoil(a,false,heavy)
          if(!a.quiet){
            const flash=document.createElement('div')
            flash.className='sfx-vignette'
            a.layer.prepend(flash)
            motion(a,flash,[{opacity:0},{opacity:heavy?.86:.57,offset:.16},{opacity:0}],300)
          }
          number(a,22,30,'red',heavy?'重擊':'受傷','−'+damage,false,ms*(1-at))
        }else impact(p,'block')
        if(deflect){
          const label=p.perfect?'完美格擋':'格擋'
          if(p.perfect&&!a.quiet){
            motion(a,a.scene.querySelector('.actor.bard img'),[{filter:'none'},{filter:'brightness(1.42) drop-shadow(0 0 14px #84ffea)',offset:.19},{filter:'none'}],285)
          }
          number(a,damage?27:22,damage?55:33,'jade',blocked?label:'',blocked?String(blocked):label,true,ms*(1-at))
        }
      }
    }
    const events=[[at,strike]]
    if(reflected)events.push([.673,a=>{
      impact(p,'counter')
      recoil(a,true,true)
      number(a,78,31,'gold',pursue?'追擊':'反擊','−'+reflected,false,ms*.33)
    }])
    return run(p,ms,prepare,events,(a,t)=>{
      const {ctx:c,rx,lx,y,u}=a
      if(selfHeal || p.id==='recover')recover(a,lx,y,t)
      if(restore&&!pursue){if(foeHeal)recover(a,rx,y,t);return}
      const charge=arc(span(t,0,at+.13))
      glow(c,rx,y,u*.36,coral,charge*.7)
      rosette(c,rx,y,u*(.34-.17*span(t,0,at)),coral,charge*.94,-t*.91)
      star(c,rx,y,u*.20,white,charge,.59+t*.38)
      if(stop||pursue){
        if(t>=at){
          const q=span(t,at,1)
          const len=u*(.15+.26*ease(q))
          for(const d of [1,-1]){
            const slash=[[rx-len,y-d*len*.65],[rx+len,y+d*len*.65]]
            line(c,slash,frost,u*.035,(1-q)*.32)
            line(c,slash,white,u*.007,1-q)
          }
          burst(a,rx,y,q,frost)
        }
      }else{
        const x=target(a)
        lightning(a,rx,x,(t-.105)/((at-.105)/.72),heavy)
        if(deflect)guard(a,lx+u*.247,y,(t-.14)/.86,!!p.perfect)
        if(t>=at)burst(a,x,y,(t-at)/(1-at),damage?coral:frost,heavy||p.perfect)
      }
      if(reflected){
        spell(a,p,pursue?lx+u*.14:target(a),rx,(t-.46)/.54,true)
        burst(a,rx,y,(t-.673)/.327,gold,true)
      }
    })
  }
  return {cast,enemy,warn,clear}
})()
