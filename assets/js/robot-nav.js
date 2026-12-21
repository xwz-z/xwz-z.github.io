// A little pick-and-place guide. The existing anchors and aria-current remain
// the source of truth; the robot can disappear without changing navigation.
(() => {
  const nav = document.querySelector('.profile .section-nav');
  const list = nav?.querySelector('.section-links');
  if (!list || !window.ResizeObserver) return;
  const links = [...list.querySelectorAll('a[href^="#"]')];
  const desktop = matchMedia('(min-width: 64rem)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const zh = document.documentElement.lang.startsWith('zh');
  const text = (en, cn) => zh ? cn : en;
  const cube = `<path d="M0 -11 11 -5V6L0 12 -11 6V-5Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M0 -11 11 -5 0 1 -11 -5Z" fill="#fff" opacity=".48"/>
    <path d="M-11 -5 0 1V12L-11 6Z" fill="#fff" opacity=".17"/>
    <path d="M-11 -5 0 1 11 -5M0 1V12" fill="none" stroke="#fff" stroke-width="1.3" opacity=".86"/>`;

  // Give every SVG its own paint servers so hiding the mobile menu never
  // disables the shading on the desktop character (and vice versa).
  function character(id, small = false) {
    return `<svg class="${small ? 'nav-bot-icon' : 'bot-art'}" viewBox="${small ? '0 0 104 84' : '0 0 104 104'}" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="shell" cx=".36" cy=".18" r=".83">
          <stop stop-color="white"/><stop offset=".54" stop-color="#faf8f2"/><stop offset=".82" stop-color="#e2ddd4"/><stop offset="1" stop-color="#aaa69f"/>
        </radialGradient>
        <linearGradient id="cherry" x2=".3" y2="1">
          <stop stop-color="#ff936e"/><stop offset=".36" stop-color="#d24e34"/><stop offset=".8" stop-color="#9f3227"/><stop offset="1" stop-color="#682423"/>
        </linearGradient>
        <linearGradient id="glass" x2=".16" y2="1">
          <stop stop-color="#10121b"/><stop offset=".5" stop-color="#232934"/><stop offset="1" stop-color="#393c46"/>
        </linearGradient>
        <linearGradient id="shine" x2=".1" y2="1"><stop stop-color="#d2e6ff" stop-opacity=".35"/><stop offset="1" stop-color="#eef8ff" stop-opacity="0"/></linearGradient>
        <path id="visor" d="M20 47Q20 29 38 28Q52 26 66 28Q84 29 84 47V49Q84 65 66 66Q52 68 38 66Q20 65 20 49Z"/>
      </defs>
      <g class="bot-pose">
        ${small ? '' : `<g fill="none" stroke="#555256" stroke-width="8" stroke-linecap="round"><path d="M34 68 30 80"/><path d="M70 68 74 80"/></g>
        <rect x="39" y="64" width="26" height="15" rx="7" fill="#5b5654"/>
        <g class="bot-payload" transform="translate(52 89)" color="#bd3f2d">${cube}</g>
        <g class="bot-hand left"><rect x="23" y="72" width="14" height="22" rx="7" transform="rotate(-21 30 83)" fill="url(#shell)" stroke="#998f82" stroke-width="1.6"/><path d="M36 80 40 89" stroke="#5b5654" stroke-width="4" stroke-linecap="round"/></g>
        <g class="bot-hand right"><rect x="67" y="72" width="14" height="22" rx="7" transform="rotate(21 74 83)" fill="url(#shell)" stroke="#998f82" stroke-width="1.6"/><path d="M68 80 64 89" stroke="#5b5654" stroke-width="4" stroke-linecap="round"/></g>`}
        <g class="bot-head">
          <g class="bot-antenna">
            <path d="M52 19V8" stroke="#454146" stroke-width="4" stroke-linecap="round"/>
            <circle cx="52" cy="6" r="5.5" fill="url(#cherry)"/><circle cx="50.5" cy="4.5" r="1.7" fill="#ffdfc9"/>
          </g>
          <rect x="4" y="33" width="96" height="28" rx="11" fill="url(#cherry)" stroke="#8f3730" stroke-width="1"/>
          <path d="M7 41V50M97 41V50" stroke="#ffba91" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M12 46Q12 16 38 15Q52 13 66 15Q92 16 92 46V51Q92 74 68 76Q52 78 36 76Q12 74 12 51Z" stroke="#948d83" stroke-width="1.8" fill="url(#shell)"/>
          <path d="M23 26Q30 17 56 18" fill="none" stroke="white" stroke-linecap="round" stroke-width="3"/>
          <g class="bot-face">
            <use href="#visor" fill="url(#glass)" stroke="#17161d" stroke-width="2"/>
            <path d="M24 45Q24 31 39 31Q70 27 78 36Q39 39 24 52Z" fill="url(#shine)"/>
            <g class="bot-eyes" fill="#fff2ca">
              <g class="bot-pupils">
                <rect x="35" y="39" width="8" height="16" rx="4"/><rect x="61" y="39" width="8" height="16" rx="4"/>
              </g>
              <path class="bot-smile" d="M33 49Q39 36 45 49M59 49Q65 36 71 49" stroke="#fff2ca" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>
            </g>
            <path d="M26 54h5M73 54h5" stroke="#e98770" stroke-width="2.6" stroke-linecap="round"/>
          </g>
        </g>
      </g>
      <g class="bot-sparks" opacity="0" fill="#ce6137">
        <path d="M0 0Q1 8 7 9Q1 10 0 18Q-1 10 -7 9Q-1 8 0 0" transform="translate(91 2)"/>
        <path d="M0 0Q1 8 7 9Q1 10 0 18Q-1 10 -7 9Q-1 8 0 0" transform="translate(13 16) scale(.73)"/>
      </g>
    </svg>`.replace(/(id="|#)(shell|cherry|glass|shine|visor)/g, '$1'+id+'-$2');
  }

  const rail = document.createElement('div');
  rail.className = 'nav-track';
  rail.setAttribute('aria-hidden','true');
  const bot = document.createElement('button');
  bot.className = 'nav-robot';
  bot.type = 'button';
  bot.setAttribute('aria-label', text('Toss the cube. Drag the robot or use the up and down keys to navigate.', '点击抛接方块，拖动或按上下键切换章节。'));
  bot.innerHTML = character('guide');
  const hint = document.createElement('span');
  hint.className = 'bot-hint';
  hint.setAttribute('aria-hidden','true');
  hint.textContent = text('Drag to navigate · Click to toss', '拖动导航 · 点击抛接方块');
  for (const a of links) {
    a.insertAdjacentHTML('afterbegin', `<span class="nav-cube" aria-hidden="true"><svg viewBox="-14 -14 28 28">${cube}</svg></span>`);
  }
  list.prepend(rail);
  list.append(bot,hint);
  nav.querySelector('.nav-toggle').insertAdjacentHTML('afterbegin',character('contents',true));
  document.querySelector('.reading-menu')?.insertAdjacentHTML('beforeend',character('reader',true));
  nav.classList.add('robo');

  const part = name => bot.querySelector('.bot-'+name);
  const head=part('head'), face=part('face'), pupils=part('pupils'), eyes=part('eyes');
  const smile=part('smile'), sparks=part('sparks'), antenna=part('antenna');
  const payload=part('payload'), left=part('hand.left'), right=part('hand.right');
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const set=(el,x,y,angle,cx,cy)=>el.setAttribute('transform',`translate(${x} ${y}) rotate(${angle} ${cx} ${cy})`);
  const current=()=>Math.max(0,links.findIndex(a=>a.hasAttribute('aria-current')));
  const nearest=y=>points.reduce((best,p,i)=>Math.abs(p-y)<Math.abs(points[best]-y)?i:best,0);
  let points=[], half=0, y=0, speed=0, destination=0, active=-1, carrying=-1;
  let frame=0, last=0, grab=null, glancing=0, gazeX=0, gazeY=0, lookX=0, lookY=0;
  let landed=0, trick=0, blink=0, timer=0, drop=-1, dropTimer=0;
  let drawModel, loadingModel=false, ignoreClick=false, tossTimer;
  function loadGuide(){
    if(!desktop.matches || loadingModel || location.protocol==='file:' ||
       document.hidden || reduce.matches || navigator.connection?.saveData)return;
    loadingModel=true;
    import('./robot/model.js').then(({mountGuide})=>{
      const canvas=document.createElement('canvas');
      canvas.className='bot-webgl';
      canvas.setAttribute('aria-hidden','true');
      drawModel=mountGuide(canvas);
      canvas.addEventListener('webglcontextlost',()=>{
        drawModel=null;canvas.remove();bot.classList.remove('has-model');wake();
      });
      bot.append(canvas);
      bot.classList.add('has-model');
      wake();
    }).catch(()=>{ /* Keep the inline guide on devices without WebGL. */ });
  }
  function finishDrop() {
    clearTimeout(dropTimer);
    drop=-1;
    target();
  }
  function carry(index) {
    if(carrying===index)return;
    links[carrying]?.classList.remove('carrying');
    links[index]?.classList.add('carrying');
    carrying=index;
  }
  function wake() {
    if(!frame && desktop.matches && !document.hidden)frame=requestAnimationFrame(draw);
  }
  function target() {
    if(!points.length || grab)return;
    const index=current();
    // Hold the dropped robot in place while native smooth scrolling passes
    // intermediate headings. Reconcile if scrolling is interrupted.
    if(drop!==-1 && index!==drop)return;
    drop=-1;
    if(active===index)return;
    active=index;
    destination=points[active];
    trick=0;
    if(reduce.matches)y=destination;
    wake();
  }
  function measure() {
    if(!desktop.matches || !list.clientHeight)return;
    const origin=list.getBoundingClientRect().top;
    points=links.map(link=>{
      const rect=link.getBoundingClientRect();
      return rect.top+rect.height/2-origin;
    });
    half=bot.offsetHeight/2;
    rail.style.top=points[0]+'px';
    rail.style.height=(points.at(-1)-points[0])+'px';
    active=current();
    y=destination=points[active];
    speed=0;
    carry(active);
    wake();
  }

  // Damped vertical travel with a little body pitch. Rest costs no animation frames.
  function draw(now) {
    frame=0;
    if(!desktop.matches || !points.length || document.hidden)return;
    const dt=last?clamp((now-last)/1000,.001,.032):1/60;
    const still=reduce.matches;
    last=now;
    const rate=grab?34:17;
    const steps=Math.ceil(dt*120), h=dt/steps;
    for(let i=0;i<steps;i++){
      speed+=(rate*rate*(destination-y)-1.67*rate*speed)*h;
      y+=speed*h;
    }
    const settled=still || (Math.abs(destination-y)<.16 && Math.abs(speed)<4);
    if(settled){ y=destination;speed=0; }
    const motion=still?0:clamp(speed/520,-1,1);
    const distance=Math.abs(destination-y);
    const arrived=distance<7 && !grab?.dragging;
    if(arrived && carrying!==active){ carry(active); landed=now; }
    if(!arrived && carrying>=0)carry(-1);
    const lift=still?0:Math.min(1,distance/40+Math.abs(motion)*.8);
    const settle=still?0:clamp((now-landed)/430,0,1);
    const bounce=landed && !still?Math.sin(settle*Math.PI*2)*(1-settle):0;
    const progress=trick?clamp((now-trick)/1040,0,1):0;
    if(progress===1)trick=0;
    const play=Math.sin(progress*Math.PI);
    const close=blink?clamp((now-blink)/170,0,1):0;
    if(close===1)blink=0;
    const eyesClosed=Math.sin(close*Math.PI);
    const smooth=still?1:1-Math.exp(-dt*15);
    gazeX+=(lookX-gazeX)*smooth;
    gazeY+=(lookY-gazeY)*smooth;
    const tilt=still?0:motion*9+gazeX*2.5-bounce*4+play*12;
    const float=still?0:-Math.sin(play*Math.PI*.65)*3-bounce*3-glancing*2;
    const pickup=landed && !still ? (1-settle)**3 : 0;
    bot.style.transform=`translate3d(${-lift*4}px,${y-half+float}px,0)`;
    rail.style.setProperty('--travel',clamp(y-points[0],0,points.at(-1)-points[0])+'px');
    const happy=play>.38 || (glancing && !grab && !trick);
    const open=Math.max(lift,play,pickup,grab?.dragging?1:0);
    if(drawModel){
      drawModel({gazeX,gazeY,tilt,happy,open,eyesClosed,carrying,progress,pickup});
    }else{
      set(head,0,0,tilt,52,46);
      set(antenna,0,0,tilt*-1.4,52,17);
      set(face,gazeX*2,gazeY*1.5,0,52,46);
      set(eyes,gazeX*4,gazeY*3,0,52,46);
      pupils.setAttribute('transform',`translate(0 47) scale(1 ${1-eyesClosed*.94}) translate(0 -47)`);
      pupils.setAttribute('opacity',happy?0:1);
      smile.setAttribute('opacity',happy?1:0);
      sparks.setAttribute('opacity',play**3);
      const orbit=2*Math.PI*progress;
      set(left,-open*5,0,open*35,31,75);
      set(right,open*5,0,-open*35,73,75);
      set(payload,52+Math.sin(orbit)*48,89+pickup*12-(1-Math.cos(orbit))*50,progress*720,0,0);
      payload.setAttribute('opacity',carrying<0?0:1);
    }
    if(!settled || blink || trick || (landed && !still && settle<1) ||
      Math.abs(gazeX-lookX)+Math.abs(gazeY-lookY)>.01)wake();
    else last=0;
  }

  function watch(event) {
    if(!desktop.matches || reduce.matches || !points.length || event.pointerType==='touch' || document.querySelector('dialog[open]'))return;
    const bounds=bot.getBoundingClientRect();
    lookX=Math.tanh((event.clientX-bounds.left-half)/120);
    lookY=Math.tanh((event.clientY-bounds.top-half)/110);
    wake();
  }
  function play() {
    if(reduce.matches) { links[current()].focus({preventScroll:true});return; }
    trick=performance.now();wake();
  }
  function idle() {
    clearTimeout(timer);
    if(!desktop.matches || reduce.matches || document.hidden)return;
    timer=setTimeout(()=>{
      if(!grab && !trick){blink=performance.now();wake();}
      idle();
    },4200+Math.random()*3400);
  }
  function followPointer(event) {
    if(!grab || event.pointerId!==grab.id)return;
    const delta=event.clientY-grab.start;
    if(!grab.dragging && Math.abs(delta)<5)return;
    grab.dragging=true;
    destination=clamp(grab.origin+delta,points[0],points.at(-1));
    const index=nearest(destination);
    links.forEach((a,i)=>a.classList.toggle('target',i===index));
    wake();
  }
  function release(commit) {
    if(!grab)return;
    const {dragging,id}=grab;
    const index=nearest(destination);
    grab=null;
    if(bot.hasPointerCapture(id))bot.releasePointerCapture(id);
    bot.classList.remove('grabbed');
    links.forEach(a=>a.classList.remove('target'));
    if(commit && dragging) {
      drop=active=index;
      clearTimeout(dropTimer);
      dropTimer=setTimeout(finishDrop,1000);
      links[index].click();
    }
    ignoreClick=commit && dragging;
    destination=points[active];
    wake();
  }
  bot.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || grab)return;
    finishDrop();
    clearTimeout(tossTimer);ignoreClick=false;
    grab={id:e.pointerId,start:e.clientY,origin:y,dragging:false};
    bot.setPointerCapture(e.pointerId);
    bot.classList.add('grabbed');
    trick=0;
  });
  bot.addEventListener('pointermove',followPointer);
  bot.addEventListener('pointerup',e=>{followPointer(e);release(true);});
  bot.addEventListener('lostpointercapture',()=>release(false));
  bot.addEventListener('pointerenter',()=>{
    glancing=1;wake();
    if(!reduce.matches && !grab)tossTimer=setTimeout(play,520);
  });
  bot.addEventListener('pointerleave',()=>{clearTimeout(tossTimer);glancing=0;wake();});
  bot.addEventListener('click',e=>{
    if(!ignoreClick || !e.detail)play();
    ignoreClick=false;
  });
  bot.addEventListener('keydown',e=>{
    if(e.key==='Escape')release(false);
    if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    e.preventDefault();
    const index=e.key==='Home'?0:e.key==='End'?links.length-1:active+(e.key==='ArrowUp'?-1:1);
    links[clamp(index,0,links.length-1)].click();
  });
  document.addEventListener('pointermove',watch,{passive:true});
  document.addEventListener('pointerleave',()=>{lookX=lookY=0;wake();});
  const observer=new MutationObserver(target);
  observer.observe(list,{attributes:true,attributeFilter:['aria-current'],subtree:true});
  const layout=new ResizeObserver(measure);
  layout.observe(list);
  // Render the inline guide immediately. Wait for the first paint and idle time
  // before importing WebGL, even if the initial load is on a small screen.
  let guideQueued=false;
  function scheduleGuide(){
    if(!desktop.matches || document.readyState!=='complete' || guideQueued || loadingModel)return;
    guideQueued=true;
    const run=()=>{guideQueued=false;loadGuide();};
    if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:2500});
    else setTimeout(run,500);
  }
  window.addEventListener('load',scheduleGuide,{once:true});
  function reset(){
    release(false);
    finishDrop();
    blink=trick=landed=lookX=lookY=0;
    scheduleGuide();
    measure();
    idle();
  }
  desktop.addEventListener('change',reset);
  reduce.addEventListener('change',reset);
  document.addEventListener('visibilitychange',reset);
  reset();
})();
