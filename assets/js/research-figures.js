// Coordinate systems stay attached to the artwork, including during camera moves.
const researchFigures = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cn = document.documentElement.lang.startsWith('zh');
  const t = (en,zh) => cn ? zh : en;
  const ns = 'http://www.w3.org/2000/svg';
  const running = new WeakMap();
  const paused = new WeakSet();
  const lengthCache = new Map();
  let uid=0;
  const ease='cubic-bezier(.22,.74,.22,1)';

  function shape(box,attrs) {
    if(typeof box==='string') return '<path d="'+box+'" '+attrs+'/>';
    const [x,y,w,h,r=0]=box;
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" '+attrs+'/>';
  }
  function stop(svg) {
    running.get(svg)?.stop();
    running.delete(svg);
  }
  function observe(svg) {
    if(!window.IntersectionObserver)return;
    const observer=new IntersectionObserver(([e])=>{
      if(e.isIntersecting) {
        paused.delete(svg);
        running.get(svg)?.resume();
      } else {
        paused.add(svg);
        running.get(svg)?.pause();
      }
    });
    observer.observe(svg);
  }

  // Cache the measured stroke length. Each beat can be sequential or simultaneous.
  function length(d) {
    if(!lengthCache.has(d)) {
      const p=document.createElementNS(ns,'path');
      p.setAttribute('d',d);
      lengthCache.set(d,p.getTotalLength());
    }
    return lengthCache.get(d);
  }
  function run(svg,tracks,cycle) {
    let frame=0, origin=performance.now();
    function tick(now) {
      const clock=Math.max(0,now-origin)%cycle;
      for(const item of tracks) {
        const progress=(clock-item.start)/item.duration;
        const visible=progress>=0 && progress<1;
        if(!visible) {
          if(item.visible)item.el.style.opacity=0;
        } else if(item.pulse) {
          const a=Math.min(1,progress*5);
          item.el.style.opacity=a*(1-progress)**1.65;
        } else {
          const d=item.length*progress;
          // A round moving head with graduated trailing strokes, clipped at either end.
          const pos=item.guide.getPointAtLength(d);
          item.head.setAttribute('transform','translate('+pos.x+' '+pos.y+')');
          item.el.style.opacity=Math.min(1,progress*7,(1-progress)*8);
          for(const band of item.bands) band.setAttribute('stroke-dashoffset',band.trail-d);
        }
        item.visible=visible;
      }
      frame=requestAnimationFrame(tick);
    }
    function pause(){ cancelAnimationFrame(frame);frame=0; }
    function resume(){ if(!frame && !paused.has(svg)) frame=requestAnimationFrame(tick); }
    running.set(svg,{pause,resume,stop:pause});
    resume();
  }

  // Route entries: SVG path, color, launch time (ms), receiving node, optional travel time.
  function paint(svg,fig,topic,{shade=.68,base='',scale=1,offset=0,annotation=''}={}) {
    stop(svg);
    const [nodes,names,color]=topic;
    const keys=nodes.split(' ').filter(Boolean);
    const layer=document.createElementNS(ns,'g');
    const mask='trace-'+(++uid);
    const [x,y,w,h]=fig.box;
    const plane=[x-4,y-4,w+8,h+8];
    const parts=[base], tracks=[], arrivals=[];
    const u=(fig.unit||1)/Math.sqrt(scale);
    const routes=names.split(' ').filter(Boolean).flatMap(name=>fig.routes[name]);
    if(keys.length) {
      const holes=keys.map(k=>shape(fig.nodes[k],'stroke="black" stroke-width="'+5*u+'" fill="black"')).join('');
      const arrows=shade===1 ? routes.filter(route=>!route[5]).map(([d])=>shape(d,'fill="none" stroke="black" stroke-width="24" stroke-linecap="round"')).join('') : '';
      parts.push('<defs><mask id="'+mask+'" maskUnits="userSpaceOnUse" x="'+(x-5)+'" y="'+(y-5)+'" width="'+(w+10)+'" height="'+(h+10)+'">'+
        shape(plane,'fill="white"')+holes+arrows+'</mask></defs>',shape(plane,'fill="white" opacity="'+shade+'" mask="url(#'+mask+')"'));
      const focus=fig.nodes[keys[0]];
      parts.push(shape(focus,'fill="'+color+'" fill-opacity=".055" stroke="'+color+'" stroke-width="'+2.25*u+'" stroke-linejoin="round"'));
    }
    for(const [d,tint,start,target,duration,dashed] of routes) {
      const size=length(d);
      const travel=duration || Math.round(180+Math.min(670,size/(fig.unit||1)*2.4));
      const common='fill="none" stroke-linecap="round" stroke-linejoin="round" ';
      const path='<path d="'+d+'" '+common;
      const tail=Math.min(54*u,size*.66);
      parts.push(path+'stroke="'+tint+'" stroke-width="'+3.1*u+'" opacity=".84" '+(dashed?'stroke-dasharray="'+7*u+' '+6*u+'"':'')+'/>');
      if(reduced.matches)continue;
      const bands=[1,.67,.34].map((fraction,i)=>path+'stroke="'+tint+'" opacity="'+[.24,.55,.95][i]+
        '" stroke-width="'+[4,5.1,6.3][i]*u+'" stroke-dasharray="'+tail*fraction+' '+(size+tail+1)+'"/>');
      parts.push('<g class="fx-beam" opacity="0">'+bands.join('')+'<g>'+
        '<circle r="'+11*u+'" fill="'+tint+'" opacity=".13"/><circle r="'+6.2*u+'" fill="'+tint+
        '"/><circle r="'+3.2*u+'" fill="#fff"/></g></g>');
      tracks.push({start:start+offset,duration:travel,length:size});
      if(target)arrivals.push([target,tint,start+travel-55]);
    }
    if(!reduced.matches) {
      for(const [key,tint,delay] of arrivals.concat(fig.beats?.[names]||[])) {
        parts.push(shape(fig.nodes[key],'class="fx-arrival" opacity="0" fill="'+tint+'" fill-opacity=".19" stroke="'+tint+'" stroke-width="'+3.5*u+'" stroke-linejoin="round"'));
        tracks.push({start:delay+offset,duration:560,pulse:true});
      }
    }
    layer.innerHTML=parts.join('')+annotation;
    const old=svg.lastElementChild;
    svg.append(layer);
    // Fast pointer sweeps cannot accumulate stale masks.
    for(const child of [...svg.children])if(child!==old && child!==layer)child.remove();
    if(layer.animate && !reduced.matches) {
      if(old) {
        const fade=old.animate([{opacity:getComputedStyle(old).opacity},{opacity:0}],{duration:155,fill:'forwards'});
        fade.onfinish=()=>old.remove();
      }
      // Let the camera carry the full artwork between regions before isolating a detail.
      layer.animate([{opacity:0},{opacity:1}],{duration:offset?320:205,delay:offset?180:0,fill:'backwards',easing:ease});
    } else old?.remove();
    if(!tracks.length)return;
    let cycle=0;
    layer.querySelectorAll('.fx-beam,.fx-arrival').forEach((el,i)=>{
      const item=tracks[i];
      item.el=el;
      if(!item.pulse) {
        item.guide=el.firstElementChild;
        item.head=el.lastElementChild;
        item.bands=[...el.querySelectorAll('path')];
        for(const band of item.bands)band.trail=parseFloat(band.getAttribute('stroke-dasharray'));
      }
      cycle=Math.max(cycle,item.start+item.duration);
    });
    run(svg,tracks,Math.max(2250,cycle+390));
  }

  // Localize interaction to the actual module. A short dwell skips incidental crossings.
  function bind(panel,preview,activate,leave) {
    let dwell;
    for(const hit of panel.querySelectorAll('.fx-hit')) {
      const key=hit.dataset.part;
      hit.addEventListener('pointerenter',e=>{
        if(e.pointerType!=='mouse')return;
        clearTimeout(dwell);
        dwell=setTimeout(()=>preview(key),50);
      });
      hit.addEventListener('pointerleave',()=>clearTimeout(dwell));
      hit.addEventListener('focus',()=>{if(hit.matches(':focus-visible'))preview(key);});
      hit.addEventListener('click',()=>{clearTimeout(dwell);activate(key);});
    }
    panel.addEventListener('pointerleave',()=>{clearTimeout(dwell);leave();});
    panel.addEventListener('focusout',e=>{if(!panel.contains(e.relatedTarget))leave();});
  }
  function hotspot(panel,box,id,label,areas) {
    const [x,y,w,h]=box;
    const hit=document.createElement('button');
    hit.type='button'; hit.className='fx-hit'; hit.dataset.part=id;
    hit.setAttribute('aria-label',label);
    for(const [a,b,c,d] of areas) {
      const span=document.createElement('span');
      Object.assign(span.style,{left:(a-x)/w*100+'%',top:(b-y)/h*100+'%',width:c/w*100+'%',height:d/h*100+'%'});
      hit.append(span);
    }
    panel.append(hit);
    return hit;
  }
  function explain(note,topic,pinned) {
    if(pinned)note.dataset.pinned=t('Pinned','已固定');
    else delete note.dataset.pinned;
    note.style.setProperty('--flow-color',topic[2]);
    if(note.querySelector('strong').textContent===topic[3])return;
    note.querySelector('strong').textContent=topic[3];
    note.querySelector('span').textContent=topic[4];
    if(!reduced.matches)note.animate?.([{opacity:.28,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240,easing:ease});
  }
  // Only recenter on explicit disclosure or widening. Deep links and result
  // rows have their own scroll positions, and closing should leave the reader put.
  function revealFigure(details) {
    requestAnimationFrame(()=>{
      if(!details.open)return;
      const bar=document.querySelector('.reading-bar');
      const top=(bar?.getBoundingClientRect().height || 0)+16;
      const bottom=window.innerHeight-16;
      const box=details.getBoundingClientRect();
      const data=details.querySelector('.fx-data:not([hidden])');
      // The optional ablation table can extend below the figure and its caption.
      const end=data ? data.getBoundingClientRect().top : box.bottom;
      if(box.top>=top && end<=bottom)return;
      const target=top+Math.max(0,(bottom-top-(end-box.top))/2);
      window.scrollBy({top:box.top-target,behavior:reduced.matches?'instant':'smooth'});
    });
  }

  // Keep the current animation and selection when widening the figure.
  function addControls(root, ui) {
    const findings=root.closest('.findings');
    const details=findings.closest('details');
    const summary=details.querySelector('summary');
    const size=document.createElement('button');
    size.type='button';
    size.className='fx-size';
    size.setAttribute('aria-controls',root.id);
    function resize(wide) {
      findings.classList.toggle('fx-wide',wide);
      const path=wide?'M2 6h4V2M12 2v4h4M2 12h4v4M12 16v-4h4':'M2 7V2h5M11 2h5v5M2 11v5h5M11 16h5v-5';
      size.innerHTML='<svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="'+path+'"/></svg><span>'+
        (wide?t('Compact','收窄'):t('Widen','加宽'))+'</span>';
      size.setAttribute('aria-label',wide?t('Restore compact layout','恢复紧凑布局'):t('Widen interactive figure','加宽交互图'));
    }
    resize(false);
    size.addEventListener('click',()=>{
      const wide=!findings.classList.contains('fx-wide');
      resize(wide);
      if(wide)revealFigure(details);
    });
    const controls=ui.querySelector('.iw-controls');
    if(controls)controls.append(size);
    else ui.prepend(size);
    summary.addEventListener('click',()=>{
      if(!details.open)revealFigure(details);
    });
    findings.classList.add('fx-inline');
    // Keep closed figures lazy until the disclosure approaches the viewport.
    let observer;
    function preload() {
      observer?.disconnect();
      for (const img of ui.querySelectorAll('.fx-panel img[loading="lazy"]')) img.loading='eager';
    }
    if(details.open) preload();
    else if('IntersectionObserver' in window && !navigator.connection?.saveData) {
      observer=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting))preload();
      },{rootMargin:'100px 0px'});
      observer.observe(summary);
    }
    details.addEventListener('toggle',e=>{
      if(e.target.open)preload();
      if(!e.target.open)resize(false);
    });
  }
  // Derive the interval marks from the visible values in both translations.
  for (const cell of document.querySelectorAll(".evidence td:has(strong)")) {
    const [a,b]=cell.textContent.split("→").map(parseFloat);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    cell.classList.add("paired");
    cell.style.setProperty("--low",Math.min(a,b)+"%");
    cell.style.setProperty("--high",Math.max(a,b)+"%");
  }
  return {addControls,paint,shape,stop,observe,bind,hotspot,explain,reduced,t,cn};
})();
