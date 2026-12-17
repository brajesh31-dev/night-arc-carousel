const wrap=(n,len)=>((n+len/2)%len+len)%len-len/2;
class TwineGallery extends HTMLElement{
 #events;#view;#size;#motion;#stage;#cards=[];#video;#w=0;#h=0;#pitch=272;#position=0;#goal=null;#raf=0;#time=0;#visible=false;#auto=false;#hover=false;#drag=null;#swing=[];#velocity=[];#hovering=-1;
 connectedCallback(){
  this.#stage=this.querySelector('[data-stage]');this.#cards=[...this.querySelectorAll('[data-card]')];this.#video=this.querySelector('video');
  if(!this.#stage||this.#cards.length<3)return;
  const signal=(this.#events=new AbortController()).signal;this.#motion=matchMedia('(prefers-reduced-motion: reduce)');this.#auto=this.hasAttribute('autoplay');
  this.#swing=this.#cards.map(()=>0);this.#velocity=this.#cards.map(()=>0);
  this.#cards.forEach((card,i)=>{
   card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!this.#drag)this.#wobble(i)},{signal});
   card.addEventListener('pointerleave',()=>{if(this.#hovering===i){this.#hovering=-1;this.#videoState()}},{signal});
   card.addEventListener('focusin',()=>{this.#auto=false;this.#wobble(i)},{signal});
   card.addEventListener('focusout',()=>{if(this.#hovering===i){this.#hovering=-1;this.#videoState()}},{signal});
  });
  this.#stage.addEventListener('pointermove',e=>{
   if(this.#drag?.id===e.pointerId){const dx=e.clientX-this.#drag.x;this.#position-=dx/this.#pitch;this.#drag.x=e.clientX;this.#nudge(dx*.034);this.#paint();}
   else if(e.pointerType==='mouse'){const hover=Boolean(e.target.closest('[data-card]'));if(hover!==this.#hover){this.#hover=hover;this.#sync()}}
  },{signal});
  this.#stage.addEventListener('pointerleave',()=>{this.#hover=false;this.#sync()},{signal});
  this.#stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;this.#auto=false;this.#goal=null;this.#drag={id:e.pointerId,x:e.clientX};this.#stage.setPointerCapture(e.pointerId);this.#sync()},{signal});
  const release=e=>{if(this.#drag?.id!==e.pointerId)return;this.#drag=null;this.#move(Math.round(this.#position))};
  for(const type of ['pointerup','pointercancel','lostpointercapture'])this.#stage.addEventListener(type,release,{signal});
  this.#stage.addEventListener('wheel',e=>{const dx=e.deltaX;if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.deltaY))return;this.#auto=false;this.#goal=null;this.#position+=dx/this.#pitch;this.#nudge(-dx*.025);this.#paint();this.#sync()},{signal,passive:true});
  this.#stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();this.#step(e.key==='ArrowRight'?1:-1)}if(e.code==='Space'&&e.target===this.#stage){e.preventDefault();this.#toggle()}},{signal});
  this.querySelector('[data-prev]')?.addEventListener('click',()=>this.#step(-1),{signal});
  this.querySelector('[data-next]')?.addEventListener('click',()=>this.#step(1),{signal});
  this.querySelector('[data-toggle]')?.addEventListener('click',()=>this.#toggle(),{signal});
  this.#motion.addEventListener('change',()=>{if(this.#motion.matches){this.#swing.fill(0);this.#velocity.fill(0);this.#goal=null;this.#paint()}this.#sync()},{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#view=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.35});this.#view.observe(this);
  this.#size=new ResizeObserver(()=>{const r=this.#stage.getBoundingClientRect();this.#w=r.width;this.#h=r.height;this.#pitch=this.#cards[0].offsetWidth+Math.min(38,Math.max(12,r.width*.033));this.#paint()});this.#size.observe(this.#stage);
  this.#sync();
 }
 disconnectedCallback(){this.#events?.abort();this.#view?.disconnect();this.#size?.disconnect();cancelAnimationFrame(this.#raf);this.#video?.pause();this.#visible=false;this.#drag=null}
 #toggle(){if(!this.#motion.matches){this.#auto=!this.#auto;this.#sync()}}
 #step(dir){this.#auto=false;this.#nudge(-dir*23);this.#move(Math.round(this.#goal??this.#position)+dir)}
 #move(goal){if(this.#motion.matches){this.#position=goal;this.#goal=null;this.#paint()}else this.#goal=goal;this.#sync()}
 #nudge(x){if(this.#motion.matches)return;this.#velocity=this.#velocity.map((v,i)=>Math.max(-145,Math.min(145,v+x*(.8+i/9))))}
 #wobble(i){this.#hovering=i;if(!this.#motion.matches)this.#velocity[i]+=61;this.#videoState();this.#sync()}
 #videoState(){if(!this.#video)return;const c=this.#cards[this.#hovering];if(this.#visible&&!document.hidden&&!this.#motion.matches&&c?.contains(this.#video))this.#video.play().catch(()=>{});else this.#video.pause()}
 #paint(){
  if(!this.#w||!this.#h)return;const n=this.#cards.length,mid=((Math.round(this.#position)%n)+n)%n;this.dataset.index=String(mid+1);
  this.#cards.forEach((c,i)=>{
   const d=wrap(i-this.#position,n),x=d*this.#pitch, f=x/this.#w;
   const y=this.#h*(.282-.35*f*f),rotate=-f*14+(this.#swing[i]||0), seen=Math.abs(x)<this.#w/2+this.#pitch*.6;
   c.style.transform=`translate(${this.#w/2+x}px,${y}px) rotate(${rotate}deg)`;c.toggleAttribute('data-visible',seen);c.inert=!seen;
  });
 }
 #sync(){
  const b=this.querySelector('[data-toggle]');if(b){b.textContent=this.#auto&&!this.#motion.matches?'Pause':'Play';b.disabled=this.#motion.matches}
  cancelAnimationFrame(this.#raf);this.#raf=0;this.#time=0;this.#videoState();
  if(this.#visible&&!document.hidden&&!this.#motion.matches&&(this.#goal!==null||this.#auto&&!this.#hover||this.#velocity.some(x=>Math.abs(x)>.3)))this.#raf=requestAnimationFrame(t=>this.#tick(t));
 }
 #tick(t){
  this.#raf=0;const dt=this.#time?Math.min(.025,(t-this.#time)/1000):0;this.#time=t;
  if(!this.#drag&&this.#goal!==null){this.#position+=(this.#goal-this.#position)*(1-Math.exp(-dt*11));if(Math.abs(this.#goal-this.#position)<.005){this.#position=this.#goal;this.#goal=null}}
  else if(!this.#drag&&this.#auto&&!this.#hover)this.#position+=dt*.18;
  for(let i=0;i<this.#cards.length;i++){this.#velocity[i]+=(-this.#swing[i]*(34+4*(i%4))-this.#velocity[i]*(5+i%3))*dt;this.#swing[i]+=this.#velocity[i]*dt}
  this.#paint();if(this.#goal!==null||this.#auto&&!this.#hover||this.#velocity.some(x=>Math.abs(x)>.3)||this.#swing.some(x=>Math.abs(x)>.14))this.#raf=requestAnimationFrame(v=>this.#tick(v));
 }
}
if(!customElements.get('twine-gallery'))customElements.define('twine-gallery',TwineGallery);
export {TwineGallery};
