/* Only explicitly opted-in bed recommendation sections. No global carousel owner. */
(() => {
  'use strict';
  function init(section) {
    if (section.dataset.bedCarouselReady) return;
    const list = section.querySelector('.slick-list');
    const track = section.querySelector('.slick-track');
    const prev = section.querySelector('[class*="CtaSlider_Prev"]');
    const next = section.querySelector('[class*="CtaSlider_Next"]');
    if (!list || !track || !prev || !next) return;
    const slides = Array.from(track.children).filter(s => s.classList.contains('slick-slide'));
    const real = slides.filter(s => !s.classList.contains('slick-cloned'));
    if (real.length < 2) return;
    section.dataset.bedCarouselReady = 'v1';
    const base = slides.indexOf(real[0]);
    let index = Math.max(0, real.findIndex(s => s.classList.contains('slick-current')));
    let width = 0, timer, moving = false, gesture = null, suppressClick = false;
    list.tabIndex = 0;
    list.setAttribute('role', 'region');
    list.setAttribute('aria-label', '其他床架');
    list.setAttribute('aria-roledescription', 'carousel');
    list.style.touchAction = 'pan-y';
    prev.setAttribute('aria-label', '上一個床架');
    next.setAttribute('aria-label', '下一個床架');
    function render(animate) {
      const mobile = matchMedia('(max-width: 767px)').matches;
      width = Math.ceil(list.clientWidth / (mobile ? 1.1 : 3.5));
      slides.forEach(s => { s.style.width = width + 'px'; });
      track.style.width = (slides.length * width) + 'px';
      track.style.transition = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'transform 500ms ease' : 'none';
      track.style.transform = `translate3d(${-((base + index + (mobile ? .1 : .5)) * width)}px,0,0)`;
      const logical = ((index % real.length) + real.length) % real.length;
      const left = (base + index + (mobile ? .1 : .5)) * width;
      slides.forEach((s, n) => {
        const visible = n * width + width > left && n * width < left + list.clientWidth;
        s.classList.toggle('slick-current', s === real[logical]);
        s.classList.toggle('slick-active', visible);
        s.setAttribute('aria-hidden', String(!visible));
        s.querySelectorAll('a').forEach(a => a.tabIndex = visible ? 0 : -1);
      });
      section.dataset.bedCarouselIndex = String(logical);
    }
    function settle() {
      clearTimeout(timer);
      index = ((index % real.length) + real.length) % real.length;
      moving = false;
      render(false);
    }
    function step(delta) {
      if (moving) return;
      index += delta;
      moving = true;
      render(true);
      timer = setTimeout(settle, 520);
    }
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    list.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1);
    });
    list.addEventListener('pointerdown', e => {
      if (e.button !== 0 || moving) return;
      gesture = {id:e.pointerId, x:e.clientX, y:e.clientY};
      suppressClick = false;
    });
    list.addEventListener('pointermove', e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      if (Math.abs(e.clientX - gesture.x) > 10 && Math.abs(e.clientX - gesture.x) > Math.abs(e.clientY - gesture.y)) {
        suppressClick = true;
        if (!list.hasPointerCapture(e.pointerId)) list.setPointerCapture(e.pointerId);
      }
    });
    list.addEventListener('pointerup', e => {
      if (!gesture || e.pointerId !== gesture.id) return;
      const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
      gesture = null;
      if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
      if (list.hasPointerCapture(e.pointerId)) list.releasePointerCapture(e.pointerId);
      setTimeout(() => { suppressClick = false; }, 0);
    });
    list.addEventListener('pointercancel', () => { gesture = null; suppressClick = false; });
    list.addEventListener('dragstart', e => e.preventDefault());
    list.addEventListener('click', e => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } }, true);
    new ResizeObserver(() => { settle(); }).observe(list);
    render(false);
  }
  const boot = () => document.querySelectorAll('section[data-bed-related-carousel="v1"]').forEach(init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();
