// Use the original manuscript figure. The training target never feeds the policy.
(() => {
  const root=document.getElementById('intentwam-architecture');
  if(!root || !window.SVGElement)return;
  const {t,paint,shape,bind,hotspot,explain,observe,reduced}=researchFigures;
  const source=root.querySelector('.iw-original a');
  const violet='#684ab5',blue='#037fae',rose='#ba2169',ink='#115b7e';
  const fig={
    box:[0,0,2063,763],unit:2.35,
    nodes:{
      first:[33,33,502,51,12],second:[741,33,389,51,12],third:[1291,33,507,85,12],
      task:[41,100,401,189,30],views:[41,306,401,271,30],state:[41,593,401,113,30],
      queries:[490,83,169,235,9],blocks:[466,342,226,364,32],grid:[733,242,210,249,13],
      z:[708,177,257,48,8],symbol:[941,184,28,39,3],token:[807,336,36,36,6],selected:[794,540,62,62,15],
      index:[709,505,102,35,5],label:[792,616,148,31,6],train:[863,523,408,97,20],
      head:[879,547,191,48,16],pred:[1092,539,65,64,9],target:[1193,541,62,61,7],
      trainLabel:[1110,626,164,36,5],tokens:[952,289,37,166,16],
      proj:[1005,349,179,44,14],p:[1210,321,70,66,6],self:[991,254,124,39,5],
      action:[1450,183,225,100,29],video:[1450,487,225,101,29],
      top:[1300,138,383,283,32],bottom:[1300,446,383,300,32],
      act:[1531,331,139,78,17],future:[1504,635,167,100,13],
      masks:[1690,127,225,35,5],open:[1689,176,357,222,12],fast:[1689,442,357,220,12],
      openCell:[1862,354,38,38,7],fastCell:[1862,618,38,38,7]
    },
    routes:{
      build:[['M446 152H485','#dd771e',0,'queries'],['M579 322V339',violet,395,'blocks',228],
        ['M446 463H463',ink,364,'blocks',259],['M446 649H463',ink,364,null,259],
        ['M695 371H726',violet,876,'grid',345]],
      anchor:[['M825 375V536',violet,200,'selected',576],
        ['M858 571H876',violet,842,'head',210],['M1073 571H1091',blue,1230,'pred',228]],
      // Solid self-attention and dashed cross-attention follow separate branches.
      share:[['M997 333.5C1096 333.5 1150 305 1218 270S1346 208 1445 208',violet,100,'action',938],
        ['M997 408C1096 408 1150 432 1218 461S1346 513 1445 513',violet,100,'video',938],
        ['M992 371H1003',violet,50,'proj',180],['M1186 371H1208',violet,279,'p',200],
        ['M1278 372C1404 366 1484 357 1484 287',violet,495,'action',670,true],
        ['M1278 372C1385 415 1526 425 1608 446Q1650 456 1650 484',violet,495,'video',670,true],
        ['M1550 286V330',rose,1310,'act',351],['M1617 590V634',blue,1310,'future',351]]
    },
    beats:{anchor:[['token',violet,0],['target',blue,1440],['train',ink,1750]],
      share:[['tokens',violet,0]]}
  };
  const topics={
    all:['','',ink,t('Why share task intent?','为什么让两个分支共享任务意图？'),
      t('Moving the bowl and placing the cheese in it are both plausible, but only one follows the instruction. ForeIntent encodes the intended change before denoising and serves as the sole task condition for both video and action.',
        '移动碗和把奶油奶酪放进碗里都符合物理规律，只有后者符合指令。ForeIntent 在去噪前表征任务要求的变化，作为视频预测与动作生成共享的唯一任务条件。')],
    build:['blocks first task views state queries z grid','build',ink,t('What defines the task?','任务意图如何形成？'),
      t('Before each action chunk, learned queries combine the instruction, current camera views and robot state in the video DiT. The resulting grid of tokens is ForeIntent.',
        '在每个动作片段去噪前，可学习的查询向量在视频 DiT 中融合语言指令、当前多视角观测与机器人状态，形成时空表征 ForeIntent。')],
    anchor:['token second z grid selected train head pred target index label trainLabel','anchor',violet,
      t('What does token i learn?','标记 i 学到了什么？'),
      t('Most tokens have a fixed camera view, time and spatial position. A linear head predicts the future visual feature at that position. The head and future target are used only during training.',
        '大多数标记对应特定视角、时间和空间位置。训练时，线性头从标记 i 预测该位置的未来视觉特征，与真实特征对齐。推理时无需该预测头或未来帧。')],
    share:['tokens third z grid proj p self top bottom masks','share',violet,
      t('One task condition, two outputs','两个分支共享任务条件'),
      t('ForeIntent is the sole task condition for both branches. Solid paths show self-attention and dashed paths show cross-attention. The action expert and video DiT denoise their respective inputs.',
        '动作专家和视频 DiT 都以 ForeIntent 作为唯一的任务条件。实线和虚线分别对应自注意力与交叉注意力，两条分支各自对动作和未来视频去噪。')]
  };
  const stages=[
    ['all',t('Overview','全图'),0,2063],
    ['build',t('Construct','意图构建'),-70,1122,[[24,25,682,693]]],
    ['anchor',t('Anchor','未来监督'),428,1122,[[707,25,565,693]]],
    ['share',t('Condition','共享条件'),941,1122,[[1274,25,777,725]]]
  ];
  const ui=document.createElement('div');
  ui.className='fdx iw';
  ui.innerHTML='<div class="iw-controls">'+stages.map(([id,label],i)=>
    '<button type="button" data-stage="'+id+'">'+(i?'<i>'+i+'</i> ':'')+label+'</button>').join('')+
    '</div>'+
    '<div class="fx-stage"><div class="iw-frame"><div class="fx-panel"><svg aria-hidden="true" viewBox="0 0 2063 763"></svg></div></div></div>'+
    '<div class="fx-reading"><div aria-live="polite" aria-atomic="true"><strong></strong> <span></span></div></div>';
  const frame=ui.querySelector('.iw-frame'), panel=frame.firstChild, svg=panel.firstChild;
  const img=source.querySelector('img').cloneNode();
  panel.prepend(img);
  const note=ui.querySelector('.fx-reading div');
  const details=root.closest('details');
  const buttons=[...ui.querySelectorAll('[data-stage]')];
  // Serve the comparison as ordinary table text when JavaScript is unavailable.
  const rows=[...root.closest('.study').querySelectorAll('th[data-model]')].map(cell=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.backbone=cell.dataset.model;
    button.textContent=cell.textContent;
    button.setAttribute('aria-controls',root.id);
    button.title=t('Inspect attention mask','查看注意力掩码');
    button.setAttribute('aria-label',cell.textContent+' · '+button.title);
    button.insertAdjacentHTML('beforeend','<svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">'+
      '<path d="M1 1h3v3H1zM5.5 5.5h3v3h-3zM10 1h3v3h-3zM1 10h3v3H1zM10 10h3v3h-3z"/>'+
      '<path opacity=".3" d="M5.5 1h3v3h-3zM1 5.5h3v3H1zM10 5.5h3v3h-3zM5.5 10h3v3h-3z"/></svg>');
    cell.replaceChildren(button);
    return button;
  });
  let current='all',preview='all',model=null;
  function render(id,zoom=false) {
    preview=id;
    const topic=topics[id].slice();
    let annotation='';
    if(id==='share') {
      if(current==='share')topic[0]=topic[0].replace('z grid','symbol');
      topic[0]=(model?model+' ':'')+topic[0]+' open fast';
      if(model) {
        const fast=model==='fast';
        // The Action row × Future column differs across the two masks.
        annotation=shape(fig.nodes[fast?'open':'fast'],'fill="white" opacity=".57"')+
          shape(fig.nodes[model+'Cell'],'fill="none" stroke="#5427a6" stroke-width="3.5"');
        topic[3]=fast?'Fast-WAM':'OpenWAM-α';
        topic[4]=fast?t('The mask blocks direct attention from action tokens to future video tokens. ForeIntent still supplies the task condition to both branches.',
          '框内位置被屏蔽，动作标记无法直接关注未来视频标记。两个分支仍通过 ForeIntent 共享任务条件。'):
          t('The mask allows action tokens to attend directly to future video tokens. Both branches also receive the shared task condition from ForeIntent.',
          '框内位置开放，动作标记可以直接关注未来视频标记。两个分支同时通过 ForeIntent 共享任务条件。');
      }
    }
    const [, , x,w]=stages.find(s=>s[0]===current);
    frame.style.paddingTop=763/w*100+'%';
    panel.style.transform='translateX('+(-x/w*100)+'%) scale('+2063/w+')';
    buttons.forEach(b=>{
      b.setAttribute('aria-pressed',b.dataset.stage===current);
      b.classList.toggle('iw-preview',b.dataset.stage===id);
    });
    rows.forEach(b=>b.setAttribute('aria-pressed',b.dataset.backbone===model));
    panel.querySelectorAll('.fx-hit').forEach(hit=>{
      hit.tabIndex=current==='all'?0:-1;
      hit.setAttribute('aria-label',current==='all'?topics[hit.dataset.part][3]:stages[0][1]);
    });
    // At high magnification isolate the relevant part of the original diagram.
    // Keep the actual arrowheads visible where a path crosses the white mask.
    paint(svg,fig,topic,{scale:2063/w,shade:current==='all' ? .68 : 1,offset:zoom ? 435 : 0,annotation});
    explain(note,topic,false);
  }
  function select(id,backbone=null) {
    const zoom=current!==id;
    current=id;
    model=backbone;
    render(id,zoom);
  }
  for(const [id,label,,,areas] of stages.slice(1))hotspot(panel,fig.box,id,label,areas);
  bind(panel,id=>{if(current==='all' && preview!==id)render(id);},
    id=>select(current==='all'?id:'all'),()=>{if(current==='all' && preview!==current)render(current);});
  buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.stage)));
  rows.forEach(b=>b.addEventListener('click',()=>{
    const next=b.dataset.backbone;
    details.open=true;
    select('share',model===next?null:next);
    const top=b.getBoundingClientRect().top;
    if (top>window.innerHeight*.32 || top<55) {
      b.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    }
  }));
  details.addEventListener('toggle',()=>{if(!details.open && model)select('all');});
  ui.addEventListener('keydown',e=>{if(e.key==='Escape')select('all');});
  reduced.addEventListener('change',()=>render(current));
  observe(svg);
  root.prepend(ui);
  researchFigures.addControls(root,ui);
  render('all');
  root.classList.add('fx-ready','iw-ready');
})();
