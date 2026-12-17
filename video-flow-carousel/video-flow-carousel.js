const wrap=(x,n)=>((x+n/2)%n+n)%n-n/2;
class VideoFlowCarousel extends HTMLElement{
 #evt;#view;#resize;#track;#cards=[];#videos=[];#motion;#on=false;#vis=false;#hover=false;#drag=null;#cur=2;#speed=0;#goal=null;#pitch=245;#w=0;#raf=0;#now=0;#playing=-1;
 connectedCallback(){
  this.#track=this.querySelector('[data-track]');this.#cards=[...this.querySelectorAll('[data-card]')];this.#videos=this.#cards.map(x=>x.querySelector('video'));
  if(!this.#track||this.#cards.length<3||this.#videos.some(n=>!n))return;
  const signal=(this.#evt=new AbortController()).signal;this.#motion=matchMedia('(prefers-reduced-motion: reduce)');this.#on=this.hasAttribute('autoplay');
  this.#cards.forEach((c,i)=>{
   c.querySelector('button')?.addEventListener('click',()=>this.#play(i),{signal});
   for(const ev of ['play','pause'])this.#videos[i].addEventListener(ev,()=>this.#labels(),{signal});
  });
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#step(-1),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#step(1),{signal});
  this.querySelector('[data-loop]')?.addEventListener('click',()=>this.#toggle(),{signal});
  this.#track.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.#step(e.key==='ArrowRight'?1:-1);}
   if(e.code==='Space'&&e.target===this.#track){e.preventDefault();this.#toggle()}
  },{signal});
  this.#track.addEventListener('pointermove',e=>{
   if(this.#drag?.id===e.pointerId){
    const dx=e.clientX-this.#drag.x,dt=Math.max(8,e.timeStamp-this.#drag.t);this.#cur-=dx/this.#pitch;
    this.#speed=Math.max(-4,Math.min(4,-dx*1000/dt/this.#pitch));this.#drag.x=e.clientX;this.#drag.t=e.timeStamp;this.#paint();
   }else if(e.pointerType==='mouse'&&!this.#hover){this.#hover=true;this.#sync()}
  },{signal});
  this.#track.addEventListener('pointerleave',()=>{this.#hover=false;this.#sync()},{signal});
  this.#track.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0))return;
   this.#on=false;this.#speed=0;this.#goal=null;this.#drag={id:e.pointerId,x:e.clientX,t:e.timeStamp};this.#track.setPointerCapture(e.pointerId);this.#sync();
  },{signal});
  const release=e=>{
   if(this.#drag?.id!==e.pointerId)return;
   if(e.type!=='pointerup'||e.timeStamp-this.#drag.t>100||this.#motion.matches)this.#speed=0;
   this.#drag=null;if(!this.#speed)this.#move(Math.round(this.#cur));else this.#sync();
  };
  for(const name of ['pointerup','pointercancel','lostpointercapture'])this.#track.addEventListener(name,release,{signal});
  this.#track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<9||Math.abs(e.deltaX)<Math.abs(e.deltaY))return;this.#on=false;this.#speed=0;this.#goal=null;this.#cur+=e.deltaX/this.#pitch;this.#paint();this.#sync()},{signal,passive:true});
  this.#motion.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#resize=new ResizeObserver(()=>{this.#w=this.clientWidth;this.#pitch=this.#cards[0].offsetWidth+22;this.#paint()});this.#resize.observe(this);
  this.#view=new IntersectionObserver(([x])=>{this.#vis=x.isIntersecting;this.#sync()},{threshold:.33});this.#view.observe(this);this.#labels();
 }
 disconnectedCallback(){this.#evt?.abort();this.#view?.disconnect();this.#resize?.disconnect();cancelAnimationFrame(this.#raf);this.#videos.forEach(v=>v.pause());this.#vis=false;this.#drag=null}
 #toggle(){if(!this.#motion.matches){this.#on=!this.#on;this.#sync()}}
 #step(d){this.#on=false;this.#speed=0;this.#move(Math.round(this.#goal??this.#cur)+d)}
 #move(goal){if(this.#motion.matches){this.#cur=goal;this.#goal=null;this.#paint()}else this.#goal=goal;this.#sync()}
 #play(i){
  const v=this.#videos[i], start=v.paused;this.#on=false;this.#speed=0;
  for(const x of this.#videos)if(x!==v)x.pause();
  if(start){this.#playing=i;v.play().catch(()=>this.#labels());const n=this.#cards.length;this.#move(this.#cur+wrap(i-this.#cur,n));}
  else{v.pause();this.#playing=-1;}this.#sync();
 }
 #labels(){
  const b=this.querySelector('[data-loop]');if(b){b.textContent=this.#on&&!this.#motion.matches?'Pause gallery':'Play gallery';b.disabled=this.#motion.matches}
  this.#cards.forEach((c,i)=>{const b=c.querySelector('button'),v=this.#videos[i],playing=!v.paused;if(!b)return;b.textContent=playing?'Ⅱ':'▶';b.setAttribute('aria-label',(playing?'Pause ':'Play ')+v.getAttribute('aria-label'));c.toggleAttribute('data-playing',playing);});
 }
 #paint(){
  if(!this.#w)return;const n=this.#cards.length, center=((Math.round(this.#cur)%n)+n)%n;this.dataset.index=String(center+1);
  this.#cards.forEach((c,i)=>{
   const d=wrap(i-this.#cur,n),x=d*this.#pitch;const visible=Math.abs(x)<this.#w/2+this.#pitch*.76;
   c.toggleAttribute('data-visible',visible);c.style.transform=`translate(-50%,-50%) translateX(${x}px) perspective(1000px) rotateY(${-d*2.6}deg)`;
   c.inert=!visible;if(!visible&&!this.#videos[i].paused)this.#videos[i].pause();
  });
 }
 #sync(){
  this.#labels();cancelAnimationFrame(this.#raf);this.#raf=0;this.#now=0;
  if(!this.#vis||document.hidden){this.#videos.forEach(v=>v.pause());return}
  if(this.#drag||this.#motion.matches)return;
  if(this.#goal!==null||this.#speed||(this.#on&&!this.#hover))this.#raf=requestAnimationFrame(t=>this.#tick(t));
 }
 #tick(t){
  this.#raf=0;const dt=this.#now?Math.min(.033,(t-this.#now)/1000):0;this.#now=t;
  if(this.#goal!==null){this.#cur+=(this.#goal-this.#cur)*(1-Math.exp(-dt*12));if(Math.abs(this.#cur-this.#goal)<.004){this.#cur=this.#goal;this.#goal=null}}
  else if(this.#speed){this.#cur+=this.#speed*dt;this.#speed*=Math.exp(-dt*4);if(Math.abs(this.#speed)<.07){this.#speed=0;this.#goal=Math.round(this.#cur)}}
  else if(this.#on&&!this.#hover)this.#cur+=dt*.19;
  this.#paint();if(this.#goal!==null||this.#speed||(this.#on&&!this.#hover))this.#raf=requestAnimationFrame(v=>this.#tick(v));
 }
}
if(!customElements.get('video-flow-carousel'))customElements.define('video-flow-carousel',VideoFlowCarousel);
export {VideoFlowCarousel};
