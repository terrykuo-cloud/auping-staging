/* Explicit opt-in only. Owns the static USP slider on mobile, not other sliders. */
(() => {
  'use strict';
  document.querySelectorAll('[data-bed-usp-mobile="v1"]').forEach(section => {
    if (section.dataset.bedUspReady) return;
    const list=section.querySelector('.slick-list'), track=section.querySelector('.slick-track');
    if (!list || !track) return;
    const slides=Array.from(track.children), real=slides.filter(s=>!s.classList.contains('slick-cloned'));
    if (real.length<2) return;
    const slider=section.querySelector('.slick-slider');
    if (slider?.slick || slider?.classList.contains('slick-initializing')) return;
    section.dataset.bedUspReady='v1';
    const dots=Array.from(section.querySelectorAll('[data-id]'));
    const originals=[list,track,...slides,...dots].map(el=>({el,attrs:Array.from(el.attributes).map(a=>[a.name,a.value])}));
    const media=matchMedia('(max-width: 767px)'), base=slides.indexOf(real[0]);
    let index=0,width=0,timer,gesture=null,moving=false,enabled=false;
    const logical=()=>((index%real.length)+real.length)%real.length;
    function render(animate=false,offset=0) {
      if (!enabled) return;
      width=list.clientWidth;
      slides.forEach(s=>s.style.width=width+'px');
      track.style.width=slides.length*width+'px';
      track.style.transition=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'transform 400ms ease':'none';
      track.style.transform=`translate3d(${-(base+index)*width+offset}px,0,0)`;
      slides.forEach((s,n)=>{s.classList.toggle('slick-current',s===real[logical()]);s.classList.toggle('slick-active',n===base+index);s.setAttribute('aria-hidden',String(n!==base+index));});
      dots.forEach((d,n)=>{d.classList.toggle('Slider_active__ipCA8',n===logical());d.setAttribute('aria-pressed',String(n===logical()));});
      section.dataset.bedUspIndex=String(logical());
    }
    function settle(){clearTimeout(timer);index=logical();moving=false;render();}
    function go(target){if(!enabled||moving)return;index=target;moving=true;render(true);timer=setTimeout(settle,420);}
    function resize(){
      clearTimeout(timer);gesture=null;moving=false;
      if(!media.matches){
        if(enabled)originals.forEach(({el,attrs})=>{Array.from(el.attributes).forEach(a=>el.removeAttribute(a.name));attrs.forEach(([k,v])=>el.setAttribute(k,v));});
        enabled=false;delete section.dataset.bedUspIndex;return;
      }
      enabled=true;index=logical();list.style.touchAction='pan-y';list.tabIndex=0;
      list.setAttribute('role','region');list.setAttribute('aria-label','床架特色介紹');
      dots.forEach((d,n)=>{d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label',`顯示第 ${n+1} 項特色`);d.style.cursor='pointer';});
      render();
    }
    dots.forEach((d,n)=>{d.addEventListener('click',()=>go(n));d.addEventListener('keydown',e=>{if(enabled&&['Enter',' '].includes(e.key)){e.preventDefault();go(n);}});});
    list.addEventListener('keydown',e=>{if(enabled&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(index+(e.key==='ArrowRight'?1:-1));}});
    list.addEventListener('dragstart',e=>{if(enabled)e.preventDefault();});
    list.addEventListener('pointerdown',e=>{if(!enabled||moving||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};});
    list.addEventListener('pointermove',e=>{
      if(!gesture||e.pointerId!==gesture.id)return;
      const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
      if(!gesture.horizontal&&Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){gesture=null;return;}
      if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){gesture.horizontal=true;if(!list.hasPointerCapture(e.pointerId))list.setPointerCapture(e.pointerId);}
      if(gesture.horizontal)render(false,Math.max(-width,Math.min(width,dx)));
    });
    list.addEventListener('pointerup',e=>{
      if(!gesture||e.pointerId!==gesture.id)return;
      const dx=e.clientX-gesture.x,swipe=gesture.horizontal&&Math.abs(dx)>Math.min(50,width*.15);
      gesture=null;if(list.hasPointerCapture(e.pointerId))list.releasePointerCapture(e.pointerId);
      if(swipe)go(index+(dx<0?1:-1));else render(true);
    });
    list.addEventListener('pointercancel',()=>{gesture=null;render();});
    new ResizeObserver(resize).observe(list);media.addEventListener('change',resize);resize();
  });
})();
