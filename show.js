(()=>{
'use strict';
const order=[1,2,3,4,5,0], set=order.map(i=>projects[i]), size=set.length;
const home=$('#home'),sky=$('#sky'),track=$('#track'),rail=$('.rail'),play=$('#play'),screenButton=$('#fullscreen'),meter=$('#timer'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const hues=['#0e2845','#132f4d','#182f4a','#163655','#112740','#14334a'].map(c=>[c,'#0c2238','#0e2845','#0e2a44']);
const fmt=x=>String(x).padStart(2,'0');
let pick=0,playing=!reduce.matches,exposed=false,gesture=null,cancelClick=false,elapsed=0,clock=0,frame=0,ambient=0,paintTime=-1,manualFull=false;
const cycle=11000;
const panes=set.map((p,i)=>{
 const a=document.createElement('a');
 a.href='#project/'+p.slug;
 a.draggable=false;a.className='projectPane';
 a.innerHTML='<img draggable="false" alt="" src="'+file(p.img)+'"><div class="overlay"><div><div class="category"></div><h2></h2></div><span class="projectOpen"></span></div>';
 a.onclick=e=>{if(cancelClick){e.preventDefault();return}pause();if(pick!==i){e.preventDefault();select(i)}};
 track.appendChild(a);
 const b=document.createElement('button');
 b.className='thumb';b.innerHTML='<img draggable="false" alt="" src="'+file(p.img)+'">';
 b.onclick=()=>{pause();select(i)};
 rail.appendChild(b);
 return [a,b];
});
function select(index){
 pick=(index+size)%size;
 elapsed=0;meter.style.strokeDashoffset=1;
 $('#place').textContent=fmt(pick+1);$('#total').textContent=fmt(size);
 $('.trackLine i').style.transform='scaleX('+((pick+1)/size)+')';
 panes.forEach(([a,b],i)=>{
  const gap=(i-pick+size+size/2)%size-size/2;
  a.dataset.pos=gap;a.style.setProperty('--side',Math.sign(gap));
  if(gap!==0&&a===document.activeElement)a.blur();a.tabIndex=gap===0?0:-1;a.setAttribute('aria-hidden',gap!==0);
  b.setAttribute('aria-current',gap===0);
 });
 ['--left','--right','--upper','--base'].forEach((key,i)=>sky.style.setProperty(key,hues[pick][i]));
 paintTime=-1;
}
function playUI(){
 const label=playing?lang('Pause|暂停'):lang('Play|播放');
 play.setAttribute('aria-pressed',playing);play.setAttribute('aria-label',label+lang(' slideshow|轮播'));play.title=play.ariaLabel;play.querySelector('span').textContent=label;
}
function pause(){playing=false;playUI()}
function shift(d){pause();select(pick+d)}
function fullscreenUI(){
 const full=!!document.fullscreenElement||!!document.webkitFullscreenElement||manualFull;
 const name=full?lang('Exit fullscreen|退出全屏'):lang('Fullscreen|全屏');
 screenButton.querySelector('span').textContent=name;screenButton.ariaLabel=name;screenButton.title=name;screenButton.setAttribute('aria-pressed',full);
 screenButton.querySelector('path').setAttribute('d',full?'M4 9h5V4M15 4v5h5M4 15h5v5M20 15h-5v5':'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5');
}
function focusMode(on){
 manualFull=on;document.body.classList.toggle('focusMode',on);
 if(on){location.hash='home';home.scrollIntoView()}fullscreenUI()
}
screenButton.onclick=async()=>{
 const root=document.documentElement;
 if(manualFull)return focusMode(false);
 try{
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
 else if(root.requestFullscreen)await root.requestFullscreen();
 else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen();
 else focusMode(true);
 }catch{if(!document.fullscreenElement)focusMode(true)}
 fullscreenUI()
};
document.addEventListener('fullscreenchange',()=>{fullscreenUI();if(!current)requestAnimationFrame(()=>home.scrollIntoView())});document.addEventListener('webkitfullscreenchange',fullscreenUI);
function words(){
 panes.forEach(([a,b],i)=>{
  const p=set[i];
  a.querySelector('h2').textContent=lang(p.name);a.querySelector('.category').textContent=lang(p.subtitle);
  a.querySelector('.projectOpen').textContent=lang('View project|查看项目');
  b.ariaLabel=lang(p.name);b.title=lang(p.name);
 });
 $('#previousProject').ariaLabel=lang('Previous project|上一个项目');$('#nextProject').ariaLabel=lang('Next project|下一个项目');
 home.ariaLabel=lang('Featured projects|作品展廊');rail.ariaLabel=lang('Choose a project|选择项目');
 playUI();fullscreenUI()
}
function nav(){
 if(!location.hash||location.hash==='#home')requestAnimationFrame(wake);
 document.body.classList.toggle('detail',!!current);
 if(location.hash&&location.hash!=='#home'&&manualFull)focusMode(false);
 if(current){let idx=set.indexOf(current);if(idx>=0&&idx!==pick)select(idx);pause()}
 const section=current?'#work':location.hash||'#intro';
 all('nav a').forEach(a=>{if(a.hash===section)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
}
$('#lang').addEventListener('click',words);
window.addEventListener('hashchange',nav);
$('#previousProject').onclick=()=>shift(-1);$('#nextProject').onclick=()=>shift(1);
play.onclick=()=>{playing=!playing;playUI();wake()};
const visible=()=>!current&&!viewer.open&&exposed&&!document.hidden;
addEventListener('keydown',e=>{
 if(e.defaultPrevented||viewer.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'&&manualFull)focusMode(false);
 if(!visible())return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();shift(e.key==='ArrowRight'?1:-1)}
 if(e.code==='Space'&&!e.target.closest('a,button,input,textarea')){e.preventDefault();play.click()}
 if(e.key.toLowerCase()==='f'&&!e.repeat&&!e.metaKey) {e.preventDefault();screenButton.click()}
});
track.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,offset:0,src:e.target.closest('a')};
 cancelClick=false;
});
track.addEventListener('pointermove',e=>{
 let g=gesture;if(!g||e.pointerId!==g.id)return;
 let dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.moving){
  if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){gesture=null;return}
  if(Math.abs(dx)<7)return;
  g.moving=true;pause();cancelClick=true;track.classList.add('isDragging');
  g.src?.setPointerCapture(e.pointerId)
 }
 g.offset=dx;track.style.setProperty('--drag',Math.tanh(dx/track.clientWidth*2)*track.clientWidth*.23+'px');
 track.style.setProperty('--tilt',Math.tanh(dx/200)*7+'deg')
});
function up(e){
 let g=gesture;if(!g||e.pointerId!==g.id)return;gesture=null;
 track.classList.remove('isDragging');track.style.removeProperty('--drag');track.style.removeProperty('--tilt');
 if(e.type==='pointerup'&&Math.abs(g.offset)>Math.min(track.clientWidth*.14,64))shift(g.offset>0?-1:1);
 setTimeout(()=>{cancelClick=false},60)
}
addEventListener('pointerup',up);addEventListener('pointercancel',up);
let lastWheel=0,delta=0;
home.addEventListener('wheel',e=>{
 const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
 if(!horizontal&&!e.shiftKey||e.ctrlKey)return;
 e.preventDefault();const t=performance.now();if(t-lastWheel<630)return;
 delta+=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?15:1);
 if(Math.abs(delta)>32){shift(Math.sign(delta));delta=0;lastWheel=t}
},{passive:false});
const canvas=$('#tide'),ctx=canvas.getContext('2d'),pointer={x:.5,y:.45,tx:.5,ty:.45};
let width,height;
function dimensions(){
 width=sky.clientWidth;height=sky.clientHeight;
 let d=Math.min(1.5,devicePixelRatio||1,2300/width);
 canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);
 paintTime=-1;draw(ambient)
}
window.addEventListener('pointermove',e=>{if(visible()){pointer.tx=e.clientX/width;pointer.ty=e.clientY/height}},{passive:true});
function draw(t){
 if(!ctx)return;
 pointer.x+=(pointer.tx-pointer.x)*.105;pointer.y+=(pointer.ty-pointer.y)*.105;
 const dx=(pointer.x-.5)*.2,dy=(pointer.y-.5)*.24;
 ctx.clearRect(0,0,width,height);
 for(let k=0;k<2;k++){
  const a=k===0?0:Math.PI;
  const y=k===0?.72:.16;
  const wave=Math.sin(t*.65+a)*.09;
  ctx.lineWidth=.9;
  for(let i=0;i<30;i++){
   const u=i/29,theta=Math.sin(t*.48+u*2+a);
   ctx.beginPath();
   ctx.moveTo(-5,height*(y+.28*u+wave));
   ctx.bezierCurveTo(width*(.2+.16*u+dx),height*(y-.56+.15*theta+dy),width*(.59+.13*u+dx),height*(y+.55+.18*theta+dy),width+3,height*(y-.19+u*.34-wave));
   ctx.strokeStyle='rgba(117,231,191,'+((.1+.3*Math.sin(u*Math.PI))*(k?.65:1))+')';ctx.stroke()
  }
 }
}
function tick(t){
 frame=0;
 if(!visible())return;
 const step=clock?Math.min(80,t-clock):0;clock=t;
 if(playing&&!gesture){elapsed+=step;if(elapsed>=cycle)select(pick+1);
 meter.style.strokeDashoffset=String(1-elapsed/cycle)}
 if(!reduce.matches&&t-paintTime>33){paintTime=t;ambient+=.034;draw(ambient)}
 if(playing||!reduce.matches)frame=requestAnimationFrame(tick)
}
function wake(){if(visible()&&!frame){clock=0;frame=requestAnimationFrame(tick)}}
new IntersectionObserver(entries=>{exposed=entries[0].intersectionRatio>.42;wake()},{threshold:[0,.42,.5,1]}).observe(home);
new ResizeObserver(dimensions).observe(sky);
document.addEventListener('visibilitychange',wake);reduce.addEventListener('change',()=>{if(reduce.matches)pause();wake()});
track.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))pause()});
words();select(0);nav();dimensions();wake();
})();
