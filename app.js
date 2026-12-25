const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const projects=[
{slug:'together-steps',name:'Together Steps|一起成长',cat:'interaction',img:'phone',subtitle:'Family support · Service design|家庭支持 · 服务设计',
focus:'Bringing practice home|让训练走进家庭',desc:'How can parents support a child between sessions with a specialist? Observations at autism support centres highlighted a gap between a structured training plan and what a family can do at home.|在两次机构训练之间，父母怎样在家中帮助孩子？对孤独症干预机构的观察，让我注意到专业训练方案与家庭日常实践之间的落差。',
detail:'Together Steps pairs a parent app with a home device. A parent can follow a guided activity, review what happened and share observations with the specialist who plans the next session.|我将家长端应用、家庭辅助设备和机构管理平台连接起来。家长可以跟随引导开展活动，回看孩子的表现，再向专业人员反馈，为下一次训练提供参考。',
media:[['together','A family activity at home|家庭使用场景']],start:0,steps:['Project overview|项目概况','Field research|实地调研','Families and specialists|家庭与机构','Motion and language experiments|动作感知与语言模型实验','Feasibility and workflow|可行性与服务流程','Device and stakeholders|设备与利益相关者','Interface design|界面设计','Reflection|设计反思']},
{slug:'living-museum',name:'The Living Museum|会讲故事的博物馆',cat:'interaction spatial',img:'museum',subtitle:'Augmented reality · Museum experience|增强现实 · 展览体验',
focus:'A clue in the gallery|展厅里的一条线索',desc:'Children can walk past a display case without noticing the story behind an object. This museum guide turns a visit into a search for clues, using an augmented reality layer to connect each exhibit to its history.|孩子可能走过展柜，却没有注意到文物背后的故事。这个儿童导览方案用增强现实技术，将一件件展品串联成一次寻找线索的旅程。',
detail:'I mapped the visit from a child’s perspective and developed a low-fidelity interaction sequence. Children examine an object, answer a question and collect virtual fragments that reveal a historical scene.|我从儿童的视角梳理参观动线，制作低保真交互原型。孩子观察文物、回答问题并收集虚拟碎片，逐步还原历史场景。',media:[['ar','Gallery observation|展厅观察']],start:8,steps:['Background and observation|背景与观察','Personas and visitor journey|用户画像与参观旅程','Experience and service blueprint|体验与服务蓝图','Prototype and technical development|原型与技术实现','Storyboard · Discovery|故事板 · 发现','Storyboard · Reconstruction|故事板 · 还原']},
{slug:'embrace-the-quiet',name:'Embrace the Quiet|拥抱静谧',cat:'interaction',img:'robot',subtitle:'Physical computing · Soft robotics|物理交互 · 柔性机器人',
focus:'An embrace you control|由使用者决定的拥抱',desc:'Long winters and isolation shape everyday life at polar research stations. I explored what a quiet physical companion might offer someone who wants a moment of comfort without speaking or looking at a screen.|漫长的极夜和隔离改变了极地科考人员的日常。我尝试设计一种安静的陪伴方式，让人不必说话或面对屏幕，也能获得片刻休息。',
detail:'In the prototype, a flex sensor detects a squeeze. Two stepper motors draw the arms inward and reverse when released. The project also explores how the same pattern of sensing and response could work at the scale of a room.|原型用弯曲传感器检测拥抱动作。两台步进电机带动手臂向内收拢，使用者松开后手臂复位。情绪舱概念进一步探索了这一反馈方式在空间尺度上的应用。',media:[['model','Companion form study|陪伴机器人形态探索']],start:14,steps:['Life in isolation|极地生活背景','Design principles and scenarios|设计原则与使用情境','Electronics and assembly|电子元件与装配','Responsive space concept|情绪舱概念']},
{slug:'four-minute-lifeline',name:'Four-Minute Lifeline|四分钟生命线',cat:'interaction',img:'rescue',subtitle:'Emergency response · System design|城市急救 · 系统设计',
focus:'Coordinating the first response|急救现场的协同',desc:'This speculative service design investigates how a bystander, a dispatcher and a drone carrying an automated external defibrillator could coordinate before an ambulance arrives.|这项概念设计关注救护车抵达前的协作，探索目击者、急救调度人员与携带自动体外除颤器的无人机如何配合。',
detail:'The work traces a call from location identification to handover. A simulation compares alternative dispatch sequences under modelled conditions. The results describe a design scenario and have not been validated in clinical use.|方案从定位求助者开始，追踪调度、设备投送和现场交接。我通过模拟对比不同调度流程，结果仅描述模型条件下的设计情境，尚未经过临床验证。',start:18,steps:['Service concept|服务概念','Interviews and case studies|访谈与案例分析','Roles and information flow|角色分工与信息流','Dispatch simulation|调度模拟','Rescue scenarios|救援情境']},
{slug:'marathon-park',name:'Lanzhou Marathon Park|兰州马拉松公园',cat:'spatial',img:'parkplan',subtitle:'Public space · Urban design|公共空间 · 城市设计',
focus:'The park after race day|赛事结束后的公园',desc:'What would bring residents back to a marathon park on an ordinary afternoon? The proposal links the Yellow River waterfront to everyday routes for running, walking and resting.|没有赛事的普通午后，什么能吸引居民再次来到马拉松公园？我的方案把黄河沿岸与日常跑步、散步及休憩的路线连接起来。',
detail:'A continuous loop provides a clear route for runners. Shorter paths lead into gardens and places to meet, allowing people to move through the park at different speeds. Plans and sections show how these routes meet the riverbank.|连续环道为跑者提供明确的路线，较短的支路通向花园和交流空间。平面与剖面展示了不同速度的人流如何接近河岸。',media:[['parkplan','Site strategy, paths and sections|场地策略、路径与剖面']]},
{slug:'sd-identity',name:'SD Identity|SD 个人品牌',cat:'identity',img:'merch',subtitle:'Visual identity · Print applications|视觉识别 · 印刷应用',
focus:'One mark across materials|从标志到日常物件',desc:'A narrow diagonal gap separates the initials in this personal identity study. The same gap lets the background show through on a business card, a notebook and a canvas tote.|这套个人视觉方案在 S 与 D 之间保留了斜向的间隙，让不同材质和底色在字母之间显露出来。',
detail:'The colour field comes from my portfolio cover. It fills the front of the card, becomes a band on the tote and frames the title on the sketchbook. The logo concept and product mockups were developed with generative AI.|渐变纹理取自我的作品集封面，在名片正面铺满全幅，在帆布袋上变成窄条，在速写本上衬托标题。这套标志概念与产品样机由生成式 AI 辅助制作。',media:[['identity','Navy and reversed marks|深蓝与反白标志'],['card.png','Business card front|名片正面'],['notebook.png','A5 sketchbook cover|A5 速写本封面']]}
];
let zh=false;try{zh=localStorage.getItem('sd-lang')==='zh'}catch{}
let filter='all',slides=[],active=0,current=null;
const lang=t=>t.split('|')[zh?1:0]||t.split('|')[0],file=s=>s.replace(/\.(jpg|png)$/i,'')+'.webp';
const casePage=$('#case'),landing=$('#landing'),viewer=$('#viewer'),stage=$('#stage');
function cards(){ $('#projects').innerHTML=projects.filter(p=>filter==='all'||p.cat.split(' ').includes(filter)).map((p,i)=>`<a class="tile" href="#project/${p.slug}"><div class="art"><img src="${file(p.img)}" alt="" ${i>1?'loading="lazy"':''}></div><h3>${lang(p.name)}</h3><p>${lang(p.subtitle)}</p></a>`).join('');all('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cat===filter))}
function renderCase(p){
slides=[...(p.media||[]),...(p.steps||[]).map((s,i)=>['board-'+(i+p.start),s])];let n=projects[(projects.indexOf(p)+1)%projects.length];
casePage.innerHTML=`<div class="caseNav"><a class="under" href="#home">${lang("Back to showcase|返回展廊")}</a><a class="under" href="#work">${lang('All projects|返回作品列表')}</a></div><h1 tabindex="-1">${lang(p.name)}</h1><div class="feature"><img src="${file(p.img)}" alt="${lang(p.name)}"><div class="story"><p class="meta">${lang(p.subtitle)}</p><h2>${lang(p.focus)}</h2><p>${lang(p.desc)}</p><p>${lang(p.detail)}</p></div></div>
<div class="gallery"><h2>${lang('Project details|项目图文')}</h2>${slides.map(([src,t],i)=>`<button class="sheet" data-open="${i}"><strong>${lang(t)}</strong><small>${lang('Enlarge image|放大查看')}</small><img loading="lazy" src="${file(src)}" alt=""></button>`).join('')}</div>
<div class="meta nextlabel">${lang('Next project|下一个项目')}</div><a class="follow" href="#project/${n.slug}">${lang(n.name)}</a>`;
casePage.querySelectorAll('.sheet').forEach(b=>b.onclick=()=>{active=Number(b.dataset.open);viewer.showModal();showSlide()})
}
function zoom(on){stage.classList.toggle('zoomed',on);$('#zoom').textContent=on?lang('Fit|适应屏幕'):lang('Zoom|放大');stage.scrollTo(0,0)}
function showSlide(){let [s,t]=slides[active];$('#full').src=file(s);$('#full').alt=lang(t);$('#caption').textContent=lang(t);$('#count').textContent=(active+1)+' / '+slides.length;$('.paging').hidden=slides.length===1;zoom(false)}
function step(i){active=(active+i+slides.length)%slides.length;showSlide()}
$('#next').onclick=()=>step(1);$('#prev').onclick=()=>step(-1);$('#close').onclick=()=>viewer.close();$('#zoom').onclick=stage.onclick=()=>zoom(!stage.classList.contains('zoomed'));
viewer.onkeydown=e=>{if(!stage.classList.contains('zoomed')){if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}};
function route(scroll=true){if(viewer.open)viewer.close();const key=location.hash.slice(1);current=projects.find(p=>'project/'+p.slug===key);landing.hidden=!!current;casePage.hidden=!current;
document.title=(current?lang(current.name)+' · ':'')+lang('Shixuan Dai — Interaction & Spatial Design|戴诗轩 · 交互与空间设计');
if(current)renderCase(current);else casePage.replaceChildren();
if(scroll){if(!current&&['about','contact','work','home','intro'].includes(key))document.getElementById(key).scrollIntoView();else scrollTo(0,0)}}
function language(){document.documentElement.lang=zh?'zh-CN':'en';all('[data-zh]').forEach(el=>{if(!el.dataset.en)el.dataset.en=el.textContent;el.textContent=zh?el.dataset.zh:el.dataset.en});$('#lang').textContent=zh?'EN':'中文';$('#lang').ariaLabel=zh?'Switch to English':'切换到中文';cards();route(false)}
$('#lang').onclick=()=>{zh=!zh;try{localStorage.setItem('sd-lang',zh?'zh':'en')}catch{}language()};
all('[data-cat]').forEach(x=>x.onclick=()=>{filter=x.dataset.cat;cards()});
addEventListener('hashchange',()=>route());language();if(location.hash)route();

for(const type of ['dragstart','contextmenu']) {
  document.addEventListener(type, event=>{
    if (event.target.closest('img, #bust, .art, .sheet, .projectPane, .colorfield')) event.preventDefault();
  });
}
