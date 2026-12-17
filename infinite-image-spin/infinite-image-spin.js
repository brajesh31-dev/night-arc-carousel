class InfiniteImageSpin extends HTMLElement{
 #scope;#io;#mq;#faces=[];#index=0;#clock;#settle;#visible=false;#play=false;#hover=false;#pivot;#last=-1;
 connectedCallback(){
  this.#pivot=this.querySelector('[data-pivot]');this.#faces=[...this.querySelectorAll('[data-face]')];
  if(!this.#pivot||this.#faces.length<2||this.#faces.length>6)return;
  const signal=(this.#scope=new AbortController()).signal;this.#mq=matchMedia('(prefers-reduced-motion: reduce)');
  this.#play=this.hasAttribute('autoplay');this.#index=Math.floor(Math.max(0,Number(this.dataset.initial)||0))%this.#faces.length;
  if(this.hasAttribute('shuffle'))for(let i=this.#faces.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[this.#faces[i],this.#faces[j]]=[this.#faces[j],this.#faces[i]];}
  this.#pivot.addEventListener('click',()=>this.#manual(1),{signal});
  this.#pivot.addEventListener('keydown',e=>{
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();this.#manual(e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Enter'){e.preventDefault();this.#manual(1)}
  },{signal});
  this.#pivot.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){this.#hover=true;this.#sync()}},{signal});
  this.#pivot.addEventListener('pointerleave',()=>{this.#hover=false;this.#sync()},{signal});
  this.#pivot.addEventListener('focus',()=>{this.#hover=true;this.#sync()},{signal});
  this.#pivot.addEventListener('blur',()=>{this.#hover=false;this.#sync()},{signal});
  this.#io=new IntersectionObserver(([x])=>{this.#visible=x.isIntersecting;this.#sync()},{threshold:.45});this.#io.observe(this);
  this.#mq.addEventListener('change',()=>this.#sync(),{signal});document.addEventListener('visibilitychange',()=>this.#sync(),{signal});
  this.#paint();this.#sync();
 }
 disconnectedCallback(){this.#scope?.abort();this.#io?.disconnect();clearTimeout(this.#clock);clearTimeout(this.#settle);this.#visible=false;this.#hover=false;}
 #manual(d){this.#play=false;this.#step(d);this.#sync()}
 #step(d){
  const n=this.#faces.length;this.#last=this.#index;this.#index=(n+this.#index+d)%n;this.dataset.direction=String(d);this.#paint();
  clearTimeout(this.#settle);this.#settle=setTimeout(()=>{this.#last=-1;this.#paint()},420);
 }
 #paint(){
  this.dataset.index=String(this.#index+1);
  this.#faces.forEach((face,i)=>{face.toggleAttribute('data-active',i===this.#index);face.toggleAttribute('data-before',i!==this.#index&&i===this.#last);face.setAttribute('aria-hidden',String(i!==this.#index))});
  this.#pivot.setAttribute('aria-label',(this.#faces[this.#index].textContent.trim()||'Current image')+'. Show next image');
 }
 #sync(){
  clearTimeout(this.#clock);
  if(!this.#play||this.#hover||!this.#visible||this.#mq.matches||document.hidden)return;
  const stagger=Math.min(900,Math.max(0,Number(this.dataset.delay)||0));
  this.#clock=setTimeout(()=>{this.#step(1);this.#sync()},1390+stagger+(this.hasAttribute('jitter')?Math.random()*190:0));
 }
}
if(!customElements.get('infinite-image-spin'))customElements.define('infinite-image-spin',InfiniteImageSpin);
export {InfiniteImageSpin};
