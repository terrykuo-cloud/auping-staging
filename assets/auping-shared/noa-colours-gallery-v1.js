/* Noa colours only: the static snapshot has no React/Slick event owner. */
(() => {
  'use strict';
  const gallery = document.querySelector('#ba5ff93a-bcd8-4cf0-8d5d-5df5d3bc00b5 [data-noa-colours-gallery="v1"]');
  if (!gallery || gallery.dataset.noaGalleryReady) return;
  const list = gallery.querySelector('.slick-list');
  const track = gallery.querySelector('.slick-track');
  const slides = Array.from(track.children);
  const real = slides.filter(s => !s.classList.contains('slick-cloned'));
  const thumbnails = Array.from(gallery.querySelectorAll('.Gallery_Thumbnail__eYWU1'));
  const dashes = Array.from(gallery.querySelectorAll('.Slider_slide__O8i_M'));
  if (real.length !== 4 || thumbnails.length !== 4) return;
  gallery.dataset.noaGalleryReady = 'v1';
  let index = 0, moving = false, timer, gesture;
  const base = slides.indexOf(real[0]);
  const logicalIndex = () => (index + real.length) % real.length;
  list.tabIndex = 0;
  list.setAttribute('role', 'region');
  list.setAttribute('aria-label', 'Noa 色彩與材質圖片');
  list.setAttribute('aria-roledescription', 'carousel');
  list.style.touchAction = 'pan-y';
  function render(animate) {
    const width = list.clientWidth;
    slides.forEach(s => { s.style.width = width + 'px'; });
    track.style.width = slides.length * width + 'px';
    track.style.transition = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'transform 400ms ease' : 'none';
    track.style.transform = `translate3d(${-((base + index) * width)}px,0,0)`;
    const selected = logicalIndex();
    slides.forEach((s, n) => {
      s.classList.toggle('slick-current', s === real[selected]);
      s.classList.toggle('slick-active', n === base + index);
      s.setAttribute('aria-hidden', String(n !== base + index));
    });
    thumbnails.forEach((t, n) => {
      t.classList.toggle('Gallery_IsCurrentSlide__PoJ9j', n === selected);
      t.setAttribute('aria-pressed', String(n === selected));
    });
    dashes.forEach((d, n) => {
      d.classList.toggle('Slider_active__ipCA8', n === selected);
      d.setAttribute('aria-pressed', String(n === selected));
    });
    gallery.dataset.noaGalleryIndex = String(selected);
  }
  function settle() {
    clearTimeout(timer);
    index = logicalIndex();
    moving = false;
    render(false);
  }
  function go(target) {
    if (moving) return;
    index = target;
    moving = true;
    render(true);
    timer = setTimeout(settle, 420);
  }
  gallery.querySelector('.Gallery_PrevSlide___4JeD').addEventListener('click', () => go(index - 1));
  gallery.querySelector('.Gallery_NextSlide__5fM2r').addEventListener('click', () => go(index + 1));
  [thumbnails, dashes].forEach(items => items.forEach((item, n) => {
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `顯示第 ${n + 1} 張 Noa 圖片`);
    item.addEventListener('click', () => go(n));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(n); }
    });
  }));
  list.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); go(index + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  list.addEventListener('dragstart', e => e.preventDefault());
  list.addEventListener('pointerdown', e => {
    if (e.button !== 0 || moving) return;
    gesture = {id:e.pointerId, x:e.clientX, y:e.clientY};
  });
  list.addEventListener('pointermove', e => {
    if (!gesture || e.pointerId !== gesture.id) return;
    if (Math.abs(e.clientX - gesture.x) > 10 && Math.abs(e.clientX - gesture.x) > Math.abs(e.clientY - gesture.y)) list.setPointerCapture(e.pointerId);
  });
  list.addEventListener('pointerup', e => {
    if (!gesture || e.pointerId !== gesture.id) return;
    const dx = e.clientX - gesture.x, dy = e.clientY - gesture.y;
    gesture = null;
    if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + (dx < 0 ? 1 : -1));
    if (list.hasPointerCapture(e.pointerId)) list.releasePointerCapture(e.pointerId);
  });
  list.addEventListener('pointercancel', () => { gesture = null; });
  new ResizeObserver(settle).observe(list);
  render(false);
})();
