import { h, calm } from './dom.js';
import { bookCard } from './book.js';

const arrow = (dir) => { const s = h('span', { 'aria-hidden': 'true', class: `arrow arrow-${dir}` }); return s; };

/** One discipline: heading on the wall, lit alcove, scrolling row of books, wooden board. */
export function shelf(cat, books) {
  const row = h('ul', { class: 'row', 'aria-label': `${cat.name} books` }, books.map(bookCard));
  const page = (dir) => row.scrollBy({ left: dir * Math.max(280, row.clientWidth * 0.8), behavior: calm.matches ? 'auto' : 'smooth' });
  const prev = h('button', { type: 'button', class: 'turn', 'aria-label': `Earlier books in ${cat.name}`, onclick: () => page(-1) }, arrow('left'));
  const next = h('button', { type: 'button', class: 'turn', 'aria-label': `More books in ${cat.name}`, onclick: () => page(1) }, arrow('right'));
  const ends = () => { prev.disabled = row.scrollLeft < 8; next.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 8; };
  row.addEventListener('scroll', ends, { passive: true });
  new ResizeObserver(ends).observe(row);
  row.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step || !e.target.matches('.open-book')) return;
    const links = [...row.querySelectorAll('.open-book')], to = links[links.indexOf(e.target) + step];
    if (to) { e.preventDefault(); to.focus({ preventScroll: true }); to.closest('.book-slot').scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); }
  });
  return h('section', { class: 'shelf', id: cat.id, 'aria-labelledby': `${cat.id}-title` },
    h('header', { class: 'shelf-head' },
      h('div', {}, h('h2', { id: `${cat.id}-title`, tabindex: '-1' }, cat.name), h('p', {}, cat.text)),
      h('div', { class: 'turns' }, prev, next)),
    h('div', { class: 'alcove' }, row, h('div', { class: 'board' }, h('span', { class: 'plaque' }, `${cat.short} · ${books.length} books`))));
}
