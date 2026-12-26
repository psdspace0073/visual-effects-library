import { h } from './dom.js';

/**
 * The before/after comparison used on every cover and in every open book.
 * One stacked WebP holds both states: top half before, bottom half after.
 * Drag anywhere with mouse or finger, or use the arrow keys on the range input.
 */
export function compare(book, { eager = false, onsplit } = {}) {
  const half = (cls) => h('div', { class: `half ${cls}` }, h('img', { src: `plates/${book.id}.webp`, alt: '', width: 640, height: 960, loading: eager ? 'eager' : 'lazy', decoding: 'async', draggable: 'false' }));
  const range = h('input', { type: 'range', min: 0, max: 100, value: 50, class: 'compare-range', 'aria-label': `${book.name}: move the divider between before and after` });
  const tags = [h('span', { class: 'state state-before', 'aria-hidden': 'true' }, 'Before'), h('span', { class: 'state state-after', 'aria-hidden': 'true' }, 'After')];
  const el = h('div', { class: 'compare' }, half('after'), half('before'), ...tags, h('div', { class: 'divider', 'aria-hidden': 'true' }, h('i')), range);

  const set = (v) => {
    const s = Math.min(1, Math.max(0, v));
    el.style.setProperty('--split', `${s * 100}%`);
    range.value = Math.round(s * 100);
    range.setAttribute('aria-valuetext', `${Math.round(s * 100)} percent before, ${100 - Math.round(s * 100)} percent after. ${book.change}`);
    // a label hides when its side is too narrow to hold it
    tags[0].classList.toggle('gone', s < 0.24);
    tags[1].classList.toggle('gone', s > 0.8);
    onsplit?.(s);
  };
  const fromPointer = (e) => { const r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
  el.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    el.getAnimations().forEach((a) => a.cancel());
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    range.focus({ preventScroll: true, focusVisible: false });
    fromPointer(e);
  });
  el.addEventListener('pointermove', (e) => el.hasPointerCapture(e.pointerId) && fromPointer(e));
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, () => el.classList.remove('dragging'));
  range.addEventListener('input', () => set(range.value / 100));
  set(0.5);
  return { el, set };
}
