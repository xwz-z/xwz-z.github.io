// Conceptual motion study. Streams of particles settle across an articulated arm.
(() => {
  const heading=document.getElementById('interests-heading');
  if (!heading || !window.ResizeObserver || !window.IntersectionObserver) return;
  const btn=document.createElement('button');
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  const dark=matchMedia('(prefers-color-scheme: dark)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let still=reduced.matches, night=dark.matches;
  btn.className='action-flow';
  btn.type='button';
  btn.append(canvas);
  function attach() {
    const h=document.getElementById('interests-heading');
    btn.setAttribute('aria-label', document.documentElement.lang==='en'
      ? 'Replay the particle arm grasp' : '重播粒子机械臂抓取动画');
    h.after(btn);
  }
  attach();
  btn.disabled=still;
  document.addEventListener('profilelanguagechange',attach);

  const {sin,cos,PI}=Math;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  let seed=274;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const arm=createParticleArm(random);
  // Each travelling point has its own surface destination, spread from the
  // pedestal to the fingers. Its height and depth determine the incoming lane.
  const travellers=Array.from({length:1470},()=>({
    target:arm.points[Math.floor(random()*arm.points.length)],
    lane:random()*2-1, age:random(), speed:.047+.043*random(),
    weight:random(), seed:random()
  }));
  let width,height,frame,visible=false,phase=0;
  let previous=0,progress=0,drift=0;
  const lightPalette=['#203047','#55728a','#bd462e','#dc401c'];
  const darkPalette=['#e8eff9','#a5bcd3','#ff9a77','#ff7148'];
  function render(time) {
    frame=0;
    if(!visible || !width || document.hidden)return;
    if(!still && progress===1 && time-previous<31){request();return;}
    const dt=previous?Math.min(80,time-previous):0;
    previous=time;
    if(!still)drift+=dt*.001;
    progress=still?1:clamp(progress+dt/3850);
    const scale=Math.min(height/135,width/280);
    const origin=width-199*scale, top=(height-132*scale)/2;
    const palette=night?darkPalette:lightPalette;
    const shift=phase+.21*sin(drift*.42);
    const small=width<250;
    ctx.clearRect(0,0,width,height);
    arm.project(progress);

    // The field is parameterised by absolute distance from the left edge.
    // A wide overlap blends each stream into the local surface normal.
    function stream(t,lane) {
      const a=2*PI*t;
      const centre=.105*sin(a*1.37+shift)+.052*cos(a*2.36-shift*.6);
      const spread=.132+.094*sin(a*1.7+lane*.9+.48)+.047*cos(a*.89+shift)+.156*smooth((t-.58)/.30);
      return height*(.49+centre+spread*lane+.034*sin(a*1.32+lane*2));
    }
    const field=Math.max(origin+82*scale,width*.68);
    // Seed light filaments with dots instead of drawing solid spline strokes.
    const lanes=small?10:22;
    for(let i=0;i<lanes;i++){
      const lane=2*i/(lanes-1)-1;
      ctx.fillStyle=palette[i%3?1:2];
      // Route neighbouring strands to different heights and parts of the
      // silhouette. The upper strands reach the elbow, the lower ones the foot.
      const endX=origin+scale*(28+62*(1-lane)*.5);
      const endY=top+scale*(55+lane*34);
      const count=Math.floor(endX/(small?2.8:2.35));
      for(let j=0;j<count;j++){
        const t=(j+(drift*(5+i%4)+i*.384)%1)/count;
        const fade=smooth(t*4)*smooth((1-t)*6);
        ctx.globalAlpha=fade*(night ? .33 : .265);
        const x=t*endX;
        const y=stream(x/field,lane);
        ctx.fillRect(x,y+(endY-y)*smooth((t-.65)/.35),.9,.9);
      }
    }
    for(const p of travellers){
      if(small && p.weight<.63)continue;
      const t=(p.age+drift*p.speed)%1;
      const q=p.target;
      const endX=origin+q.X*scale, endY=top+q.Y*scale;
      const x=endX*t;
      const join=smooth((x-origin*(.62+.27*p.seed))/(endX-origin*(.62+.27*p.seed)));
      const lane=p.lane*.59+.41*(q.Y-66)/62;
      const y0=stream(x/field,lane)+height*(p.seed-.5)*(.06+.38*(1-t)**2);
      const y=y0+(endY-y0)*join;
      ctx.fillStyle=palette[p.lane>.3?2:1];
      ctx.globalAlpha=smooth(t*4)*smooth((1-t)*9)*(.12+.48*p.weight)*(1-.34*join);
      const r=.46+.91*p.weight;
      ctx.fillRect(x,y,r,r);
    }

    // Keep the tool legible from the first frame. The outer particles settle
    // over a broad area; no material changes or single convergence point.
    const settle=smooth(progress/.23);
    const radius=Math.max(.56,scale);
    for(const q of arm.points){
      // A thin moving fringe keeps the lower arm continuous with the stream.
      const edge=q.ink===2||q.ink===3;
      const edgeMix=.008+.89*(1-smooth((q.X-6)/80));
      const pulse=.5+.5*sin(drift*(.74+.3*q.seed)+q.seed*87);
      const dissolve=edgeMix*q.offset**(edge?4:2)*(pulse**3);
      const scatter=q.ink===3 ? 0 : (1-settle)*q.offset**4+settle*dissolve;
      const x=origin+q.X*scale-scatter*(.14*width+scale*24);
      const y=top+q.Y*scale+scatter*(stream(x/field,2*q.seed-1)-(top+q.Y*scale));
      const r=radius*q.size*((edge?1.07:.89)+q.seed*.29);
      ctx.fillStyle=palette[q.ink];
      ctx.globalAlpha=clamp(q.alpha*(edge?1.25:1.09)*(.83+.17*q.seed)*(1-.62*scatter));
      ctx.fillRect(x-r*.5,y-r*.5,r,r);
    }
    ctx.globalAlpha=1;
    if(!still)request();
  }
  function request() {
    if(!frame && visible && !document.hidden)frame=requestAnimationFrame(render);
  }
  function replay(){
    progress=still?1:0;
    previous=0;
    btn.disabled=still;
    request();
  }
  btn.addEventListener('click',()=>{phase+=1.36;replay();});
  new ResizeObserver(()=>{
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    const density=Math.min(3,devicePixelRatio||1);
    canvas.width=Math.round(width*density);
    canvas.height=Math.round(height*density);
    ctx.setTransform(density,0,0,density,0,0);
    request();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (!visible) {cancelAnimationFrame(frame);frame=0;return;}
    previous=0;
    request();
  }).observe(btn);
  dark.addEventListener('change',event=>{night=event.matches;request();});
  reduced.addEventListener('change',event=>{still=event.matches;replay();});
  document.addEventListener('visibilitychange',request);
})();
