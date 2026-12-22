// Original figures and injection-position ablation, ForeDiffusion (AAAI 2026).
// Keep the static figures, links and captions available if enhancement fails.
(() => {
  const root = document.querySelector('#forediffusion-architecture');
  if (!root || !window.SVGElement) return;
  const {t,reduced,paint,shape,bind,hotspot,explain,observe,stop} = researchFigures;
  const originals = [...root.querySelectorAll('figure')];
  const tabs = [...root.querySelectorAll('input[name=fd-figure]')];
  const ink = '#09658c', forecast = '#008bb9', current = '#bd3866', loss = '#aa651e';

  // Native Fig. 2 pixels. Keep the trapezoid and the two three-way branches
  // registered with the source rather than inferring them from a screenshot.
  const overview = {
    box:[0,0,2855,1531], unit:3,
    nodes:{
      vision:[10,5,1017,397,67], obs:[272,452,506,127,20],
      embedding:[12,624,1017,257,42], state:[268,929,506,127,20],
      robot:[4,1115,1018,411,68], time:[1154,23,412,68,13],
      context:[1131,169,441,136,18], encoder:'M1687 158L1886 199V280L1687 322Z',
      predicted:[2013,191,90,86,18], future:[2179,19,185,114,16],
      viewLabel:[2122,198,280,66,10], target:[1133,375,414,117,18],
      mse:[1738,353,122,50,8],consistency:[2160,346,211,122,61],joint:[2457,323,392,169,83],
      train:[2457,58,392,168,84], diffusion:[2644,642,184,98,48],
      tokens:[1112,631,781,184,20],noisy:[1516,829,381,85,18],
      policy:[1112,956,762,127,20],update:[1112,1153,779,183,14],
      repeat:[1225,1349,630,142,15], network:[1945,573,897,436,72],
      output:[1949,1061,893,465,77], forecastToken:[1446,702,91,86,18],
      injected:[2627,871,197,109,20], forecastLabel:[1172,817,303,55,10],
      rightBlocks:[2427,672,187,162,16], leftBlocks:[2169,672,186,162,16],
      frame1:[1977,1191,253,268,0],frame2:[2272,1191,253,268,0],frame3:[2565,1191,254,268,0]
    },
    routes:{
      vision:[['M517.5 403V451',ink,0,'obs'],['M518.5 580V621',ink,355,'embedding']],
      state:[['M517.5 1111V1059',ink,0,'state'],['M520.5 928V883',ink,355,'embedding']],
      embedding:[['M1031 753H1122',current,720,'tokens']],
      forecast:[['M1585 235H1678',forecast,0,'encoder'],['M1898 235H1991',forecast,362,'predicted'],
        ['M2058 174V58',forecast,724,null,315],['M1586 58H2058',current,222,null,817],
        ['M2058 58H2126',forecast,1039,'future',209]],
      supervision:[['M1585 420H2058',loss,0,null,593],['M2058 294V420',loss,275,null,318],
        ['M2058 420H2125',loss,595,'consistency'],['M2377 407H2447',loss,943,'joint'],
        ['M2736 633V502',loss,886],['M2663 310V241',loss,1320,'train']],
      forecastUse:[['M1488 817V949',forecast,1520,'policy'],
        ...[2590,2520,2452].map((x,i)=>['M2626 964H'+(x+19)+'Q'+x+' 964 '+x+' 945V835',forecast,1520,null,320+i*96])],
      global:[...[2194,2260,2331].map((x,i)=>['M2158 964H'+(x-19)+'Q'+x+' 964 '+x+' 945V835',current,0,null,320+i*96])],
      condition:[...[2590,2520,2452].map((x,i)=>['M2626 964H'+(x+19)+'Q'+x+' 964 '+x+' 945V835',forecast,840,null,320+i*96])],
      bridge:[['M2364 753H2418',ink,560,'rightBlocks']],
      denoise:[['M1488 817V949',forecast,0,'policy'],['M1722 903V950',ink,110],
        ['M1488 1088V1147',ink,575,'update']],
      loop:[['M1259 1377Q1304 1334 1355 1377',ink,925],
        ['M1366 1396Q1382 1452 1318 1479',ink,1178],
        ['M1298 1479Q1238 1467 1251 1396',ink,1430],['M1424 1418H1539',ink,1760]]
    },
    beats:{
      'forecast forecastUse':[['forecastToken',forecast,1280],['injected',forecast,1320],['rightBlocks',forecast,1850]],
      'denoise loop':[['frame1',ink,50],['frame2',ink,960],['frame3',ink,1970]]
    },
    // A focus region lists the visible nodes, paths, and a short reading note.
    topics: {
      vision:['vision obs embedding tokens','vision embedding',ink,
        t('Point-cloud encoding','点云编码'),
        t('A PointNet-style encoder processes two consecutive point clouds. Their features are paired with robot states from the same two frames.',
          '点云编码器提取相邻两帧的三维特征，再与同一时刻的机器人本体状态配对。')],
      robot:['robot state embedding tokens','state embedding',ink,
        t('Robot state','机器人本体状态'),
        t('Proprioception describes the robot’s configuration. Pairing it with the point clouds gives the policy a short history of how the robot and scene changed together.',
          '本体状态描述机器人自身的构型。策略结合两帧状态和点云，获取机器人和环境在这段时间里的变化信息。')],
      encoder:['encoder context predicted viewLabel future time injected rightBlocks forecastToken forecastLabel policy','forecast forecastUse',forecast,
        t('Predicting the next observation','下一帧特征预测'),
        t('The Fore Encoder predicts features one observation ahead. The same forecast appears in blue below, where it conditions the denoiser at every step.',
          'Fore Encoder 从当前表征预测下一帧特征。下方蓝色标记对应这份预测，它与时间步编码一起构成条件 Ĝ，参与每一步动作去噪。')],
      training:['consistency target viewLabel predicted joint train mse diffusion','supervision',loss,
        t('Training only','仅用于训练'),
        t('A consistency loss compares predicted and observed next-frame features. It is optimized together with the noise prediction loss. The policy never reads the true next frame at inference.',
          '一致性损失衡量预测特征与真实下一帧特征之间的差异，并与噪声预测损失联合优化。推理时无需读取真实下一帧。')],
      policy:['policy tokens noisy update repeat','denoise loop',forecast,
        t('One denoising step','单步去噪'),
        t('At step k, the network estimates noise in the action sequence using both conditions. The sampler uses that estimate to update the sequence from Aₖ to Aₖ₋₁.',
          '在第 k 步，网络结合当前条件 G 和预测条件 Ĝ 估计动作序列中的噪声。采样器据此将动作序列从 Aₖ 更新到 Aₖ₋₁。')],
      network:['network tokens noisy policy update','global bridge condition denoise',forecast,
        t('Where does foresight help?','预测信息在哪里起作用？'),
        t('The encoder first processes the current scene. What changes if the forecast enters later, as the decoder refines the action sequence?',
          '先用当前观测编码动作，再在解码时引入未来预测，与一开始就加入预测相比，结果有何不同？点击查看注入路径与消融实验。')],
      output:['output policy update repeat tokens noisy','denoise loop',ink,
        t('From noise to actions','从噪声到动作序列'),
        t('Repeated updates turn an initially noisy sequence into a predicted action sequence. The three images show successive stages of denoising within one decision.',
          '采样器反复修正带噪序列，得到最终的动作预测。右下角三张图展示一次决策中不同去噪阶段的动作序列。')]
    },
    hits: {
      vision:[[5,2,1030,885]],robot:[[4,910,1030,617]],
      encoder:[[1098,4,1326,340],[1434,695,115,118],[1164,815,316,62]],
      training:[[1098,348,1326,155],[2454,54,397,445],[2643,639,187,105]],
      policy:[[1084,555,846,785]],network:[[1944,572,900,438]],
      output:[[1948,1060,895,468],[1084,1342,846,185]]
    }
  };

  const detail = {
    box:[0,0,1040,555],
    nodes:{
      input:[1,114,235,86,15], down:[278,128,192,60,10], pool:[542,128,260,60,10],
      mid:[835,128,192,188,30], decoder:[575,257,193,59,10],
      up:[282,257,259,59,10], result:[1,244,235,86,15],
      g:[541,5,261,72,12], future:[542,366,262,73,12], dims:[125,458,903,85,12]
    },
    routes:{
      current:[['M540 41H374V125',current,0,'down',474,true],
        ['M803 41H931V125',current,0,'mid',560,true]],
      down:[['M236 158H277',ink,245,'down'],['M470 158H540',ink,923,'pool'],['M802 158H834',ink,1300,'mid']],
      up:[['M835 286H769',ink,45,'decoder'],['M575 286H542',ink,538,'up'],['M282 286H237',ink,890,'result']],
      pass:[['M835 286H769',ink,1600,'decoder'],['M575 286H542',ink,2030,'up'],['M282 286H237',ink,2390,'result']],
      mid:[['M672 365V318',forecast,90,'decoder',300,true]],
      early:[['M542 402H277Q257 402 257 382V298C274 298 274 274 257 274V175Q257 158 276 158',forecast,0,'down',885,true]]
    },
    topics:{
      global:['g down mid input pool','current down',current,
        t('Current condition G','当前条件 G'),
        t('The observation history and timestep form G. Its two dashed paths lead to the first residual block and the middle block, providing context for the noisy actions.',
          '历史观测表征与时间步编码构成 G。沿上方两条虚线，G 分别进入第一个残差块和中间模块，为带噪动作提供当前场景信息。')],
      input:['input down pool mid g','down current',ink,
        t('Encoding noisy actions','编码带噪动作'),
        t('The encoder processes the noisy action sequence at the current diffusion step. Downsampling reduces its temporal resolution before the middle block.',
          '编码器处理当前扩散步的带噪动作序列，通过下采样降低时间分辨率，再将表征传入中间模块。')],
      output:['decoder mid up result','up',ink,
        t('Decoding the update','解码动作更新'),
        t('The decoder restores temporal resolution. The sampler uses the network’s noise estimate to compute the next, less noisy action sequence.',
          '解码器通过上采样恢复动作序列的时间分辨率。采样器利用网络估计的噪声计算下一步的动作序列。')],
      dims:['down pool decoder dims','',ink,
        t('Condition dimensions','条件向量维度'),
        t('The colors identify conditioning widths in the paper. The downsampling path uses 384 dimensions and the upsampling path uses 512.',
          '原图用颜色标注条件向量的维度。下采样路径使用 384 维条件，上采样路径使用 512 维条件。')]
    },
    hits:{
      global:[[274,0,752,104]], input:[[0,108,815,99],[824,108,211,211]],
      output:[[0,229,553,107]], future:[[559,226,252,110],[521,348,300,103]],
      dims:[[122,455,907,93]]
    }
  };

  // Table 3. Reported percentages and dispersion, not the Table 2 comparison.
  const sites = [
    {label:t('No forecast','无预测'), data:[61,44,49,50.5,32.6],
      topic:['input down pool mid decoder up result g','current down pass',current,
        t('Without a forecast','移除预测条件'),
        t('The denoiser sees only the current condition G. Adding the forecast at the input raises average success from 50.5% to 67.7%.',
          '仅依赖当前条件 G 时，平均成功率为 50.5%。在输入端加入预测后，平均成功率升至 67.7%。')]},
    {label:t('Early','输入端'), data:[71,60,66,67.7,28.1],
      topic:['down input g future pool mid decoder up result','current early down pass',forecast,
        t('Early injection','输入端注入'),
        t('The forecast enters alongside G at the input. This variant averages 67.7% and scores 60% on Hard tasks, one point above mid-stage injection.',
          '预测条件与 G 一同在网络输入端注入。平均成功率为 67.7%，Hard 子组为 60%，比中段注入高 1 个百分点。')]},
    {label:t('Mid-stage','中段'), data:[73,59,75,70.3,27.3],
      topic:['decoder future up result mid','mid up',forecast,
        t('Mid-stage injection','中段注入'),
        t('Ĝ enters just before upsampling. Compared with early injection, average success rises 2.6 points. The largest gain is on Very Hard tasks, from 66% to 75%.',
          'Ĝ 在上采样前进入解码器的残差块。与输入端注入相比，平均成功率提高 2.6 个百分点，最大增益来自 Very Hard 子组（66% → 75%）。')]}
  ];

  const ui = document.createElement('div');
  ui.className = 'fdx';
  const button = (cls,text) => '<button type="button" class="'+cls+'">'+text+'</button>';
  ui.innerHTML = '<div class="fx-stage"></div><div class="fx-reading">'+
    '<div aria-live="polite" aria-atomic="true"><strong></strong> <span></span></div>'+
    button('fx-jump','')+'</div><div class="fx-data" hidden></div>';
  const stage = ui.querySelector('.fx-stage');
  const jump = ui.querySelector('.fx-jump');
  const table = ui.querySelector('.fx-data');
  const note = ui.querySelector('.fx-reading div');
  let page = tabs[1].checked ? 1 : 0;
  let site = 2, pinned = null, transitioning = false;
  const figures = [overview,detail];
  const pct = n => n*100+'%';

  function makePanel(fig,i) {
    const panel = document.createElement('div');
    panel.className = 'fx-panel';
    const img = originals[i].querySelector('img').cloneNode();
    panel.append(img);
    panel.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="'+fig.box.join(' ')+
      '" preserveAspectRatio="none"></svg>');
    for(const [id,areas] of Object.entries(fig.hits)) {
      const label=id==='future' ? t('Forecast injection','预测条件注入') :
        id==='network' ? t('Open the denoising network','展开去噪网络') : fig.topics[id][3];
      const hit=hotspot(panel,fig.box,id,label,areas);
      if(id==='network')hit.firstChild.innerHTML='<i aria-hidden="true">↗</i>';
    }
    if (!i) {
      // Smaller targets take precedence where the full policy is also clickable.
      for (const id of ['encoder','training']) panel.append(panel.querySelector('[data-part='+id+']'));
    }
    bind(panel,id=>{
      if(!transitioning && !pinned && page===i && id!==active)describe(id);
    },id=>{
      if(transitioning || page!==i)return;
      if(id==='network'){navigate(1,true);return;}
      pinned=pinned===id?null:id;
      describe(pinned);
    },()=>{if(page===i && !pinned && !transitioning && active)describe(null);});
    observe(panel.querySelector('svg'));
    stage.append(panel);
    return panel;
  }
  const panels=figures.map(makePanel);

  function overlay(topic,selected) {
    let base='';
    if(page && site!==2){
      base='<rect x="657" y="317" width="31" height="48" fill="white"/>';
      if(!site)base+=shape(detail.nodes.future,'fill="white" opacity=".85"');
      else base+='<path d="'+detail.routes.early[0][0]+'" stroke="white" fill="none" stroke-width="7"/>'+
        '<path d="M267 153L277 158L267 163Z" fill="#0784ae"/>';
    }
    paint(panels[page].querySelector('svg'),figures[page],topic,
      {base,shade:selected ? .67 : .23,offset:transitioning ? 420 : 0});
  }

  const introduction=['','',ink,t('Why inject the forecast in the decoder?','为什么在解码器中引入预测？'),
    t('An early forecast passes through the full encoder. Injecting it just before upsampling gives the denoiser a direct path to the forecast as it refines the action sequence.',
      '在输入端加入的预测特征要经过整个编码器。将其放在上采样之前，去噪网络在逐步修正动作序列时就能直接利用预测信息。')];
  let active=null;
  function describe(id) {
    active=id;
    const topic=(!id || id==='future') ? (page?sites[site].topic:introduction) : figures[page].topics[id];
    const panel=panels[page];
    panel.querySelectorAll('.fx-hit').forEach(hit=>{
      const key=hit.dataset.part;
      if(key!=='network')hit.setAttribute('aria-pressed',String(key===pinned));
      hit.classList.toggle('fx-current',key===id);
    });
    // A variant changes the same connection even when another block has focus.
    const view=topic.slice();
    if(page && site===1 && !view[1].includes('early'))view[1]+=' early';
    overlay(view,!!id);
    explain(note,topic,pinned);
    jump.textContent=page?t('← Overview','← 整体架构'):t('Injection ablation →','注入位置消融 →');
  }

  // Table 3 reports a separate benchmark mean, not the mean of the three groups.
  const labels=['Medium','Hard','Very Hard',t('Average','平均')];
  table.innerHTML='<div class="fx-head"><h4>'+t('MetaWorld · injection sites','MetaWorld · 注入位置消融')+
    '</h4><a href="https://arxiv.org/pdf/2601.12925#page=7">'+t('Table 3 ↗','论文表 3 ↗')+'</a></div>'+
    '<div class="fx-options">'+sites.map(row=>button('fx-choice',row.label)).join('')+'</div>'+
    '<div class="fx-chart" aria-live="polite" aria-atomic="true">'+
      '<div class="fx-line fx-key"><span>'+t('Success','成功率')+'</span>'+
      '<div class="fx-axis" aria-hidden="true"><span>40%</span><span>60%</span><span>80%</span></div>'+
      '<span class="fx-ref"></span><span class="fx-pick"></span><span>'+t('Δ (pp)','差值')+'</span></div>'+
      labels.map(label=>'<div class="fx-line"><span>'+label+'</span>'+
        '<div class="fx-scale" aria-hidden="true"><i></i></div><span></span><strong></strong><span></span></div>').join('')+
    '</div><small></small>';
  const rows=[...table.querySelectorAll('button')];
  rows.forEach((btn,i)=>{
    btn.addEventListener('click',()=>{
      site=i;
      pinned=null;
      markSite();
      describe(null);
    });
  });
  function markSite() {
    rows.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===site)));
    // Compare the two injection sites to each other, and removal to mid-stage.
    const ref=sites[site===2?1:2], picked=sites[site];
    table.querySelector('.fx-ref').textContent=ref.label;
    table.querySelector('.fx-pick').textContent=picked.label;
    const position=value=>(value-40)*2.5+'%';
    table.querySelectorAll('.fx-scale').forEach((scale,i)=>{
      const a=ref.data[i], b=picked.data[i], diff=+(b-a).toFixed(1);
      scale.style.setProperty('--from',position(a));
      scale.style.setProperty('--to',position(b));
      const [, , before, after, delta]=scale.parentElement.children;
      before.textContent=a+'%';
      after.textContent=b+'%';
      delta.textContent=(diff>0?'+':'−')+Math.abs(diff);
      delta.classList.toggle('fx-loss',diff<0);
    });
    const mean=row=>row.label+' '+row.data[3]+' ± '+row.data[4];
    table.querySelector('small').textContent=t('Reported averages (%)','差值单位为百分点。论文报告的平均成功率（%）')+
      ' · '+mean(ref)+'  /  '+mean(picked);
  }

  // Map the network rectangle in Fig. 2 to the full Fig. 3 viewport.
  async function navigate(next,focusTab=false) {
    tabs[next].checked=true;
    if (next===page) return;
    const previous=page;
    page=next;
    pinned=null;
    transitioning=true;
    const [outer,inner]=panels;
    panels.forEach((p,i)=>{p.getAnimations?.().forEach(a=>a.cancel());p.hidden=false;p.inert=i!==page;});
    if(focusTab)tabs[page].focus({preventScroll:true});
    table.hidden=!page;
    describe(null);
    const [x,y,w,h]=overview.nodes.network;
    const [a,b,width,height]=overview.box;
    const dx=(x-a)/width, dy=(y-b)/height, sx=w/width, sy=h/height;
    // Uniform magnification preserves aspect. The entering panel covers the
    // outgoing network box at every frame, with one shared center and easing.
    const ratio=Math.max(sx,sy);
    const ax=dx+(sx-ratio)/2, ay=dy+(sy-ratio)/2;
    const zoom='translate('+pct(-ax/ratio)+','+pct(-ay/ratio)+') scale('+1/ratio+')';
    const inset='translate('+pct(ax)+','+pct(ay)+') scale('+ratio+')';
    if (!reduced.matches && outer.animate) {
      const opts={duration:650,easing:'cubic-bezier(.42,0,.19,1)',fill:'both',direction:page?'normal':'reverse'};
      const animation=outer.animate([{transform:'none',opacity:1},{opacity:1,offset:.57},{transform:zoom,opacity:0}],opts);
      const incoming=inner.animate([{transform:inset,opacity:0,borderRadius:'8%'},{opacity:0,offset:.09},
        {opacity:1,offset:.52},{transform:'none',opacity:1,borderRadius:'0'}],opts);
      try {await Promise.all([animation.finished,incoming.finished]);} catch {return;}
      animation.cancel();incoming.cancel();
    }
    panels[previous].hidden=true;
    stop(panels[previous].querySelector('svg'));
    panels[previous].querySelector('svg').replaceChildren();
    transitioning=false;
  }

  tabs.forEach((tab,i)=>tab.addEventListener('change',()=>{if(tab.checked)navigate(i);}));
  jump.addEventListener('click',()=>navigate(1-page,true));
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){pinned=null;describe(null);}
  });
  reduced.addEventListener('change',()=>describe(active));
  panels[1-page].hidden=true;
  table.hidden=!page;
  markSite();
  root.insertBefore(ui, originals[0]);
  root.classList.add('fx-ready');
  researchFigures.addControls(root,ui);
  describe(null);
})();
