import { byId, categories, categoryById, levels, search, techniques } from './data/index.js';
import { h, calm } from './ui/dom.js';
import { motif } from './ui/motifs.js';
import { compare } from './ui/compare.js';
import { bookCard } from './ui/book.js';
import { shelf } from './ui/shelf.js';
import { closeDetail, mountDetail, openDetail } from './ui/detail.js';

const $ = (s) => document.querySelector(s);
const title = document.title;
document.head.append(h('style', {}, categories.map((c) => `[data-motif=${c.motif}]{--motif:${motif(c.motif)}}`).join('')));

// --- front of the shop
$('#stats').append(`${techniques.length} techniques`, h('br'), `${categories.length} disciplines`);
const window1 = byId.get('volumetric-lighting'), shown = compare(window1, { eager: true });
$('#window').append(shown.el, h('p', { class: 'window-note' }, h('a', { href: `#${window1.id}` }, window1.name), ` ${window1.line}`));
if (!calm.matches) shown.el.animate([{ '--split': '50%' }, { '--split': '74%', offset: 0.35 }, { '--split': '30%', offset: 0.75 }, { '--split': '50%' }], { duration: 3200, delay: 700, easing: 'ease-in-out' });

$('#spines').append(...categories.map((c, i) => h('li', {}, h('a', { href: `#${c.id}`, class: 'spine', 'data-motif': c.motif, style: `--cloth:${c.cloth[0]};--tall:${[196, 178, 206, 186, 170, 200, 182, 192][(i * 5) % 8]}px` }, h('span', {}, c.short)))));
$('#shelves').append(...categories.map((c) => shelf(c, techniques.filter((t) => t.category === c.id))));

// picture lights warm up as a shelf comes into view
const lamps = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '-18% 0px -18% 0px' });
document.querySelectorAll('.alcove').forEach((a) => lamps.observe(a));

// --- search and filters
const form = $('#find'), { q, shelfFilter, level } = form.elements;
shelfFilter.append(...categories.map((c) => h('option', { value: c.id }, c.name)));
level.append(...levels.slice(1).map((l, i) => h('option', { value: i + 1 }, l)));
const themes = [...techniques.reduce((m, t) => t.tags.reduce((a, g) => a.set(g, (a.get(g) ?? 0) + 1), m), new Map())].sort((a, b) => b[1] - a[1]).map(([g]) => g);
$('#themes').append(...themes.map((g) => h('li', {}, h('button', { type: 'button', class: 'theme', onclick: () => browse(g) }, g))));

function refresh() {
  const query = q.value.trim(), on = !!(query || shelfFilter.value || level.value), found = on ? search(query, { category: shelfFilter.value, level: +level.value }) : [];
  const where = [shelfFilter.value && `in ${categoryById.get(shelfFilter.value).name}`, level.value && `at ${levels[level.value].toLowerCase()} level`].filter(Boolean).join(', ');
  $('#front').hidden = $('#shelves').hidden = on;
  $('#results').hidden = !on;
  $('#count').textContent = on ? `${found.length || 'No'} ${found.length === 1 ? 'book' : 'books'}${query ? ` for “${query}”` : ''}${where ? ` ${where}` : ''}` : '';
  $('#none').hidden = found.length > 0;
  $('#found').hidden = !found.length;
  $('#found').replaceChildren(...found.map(bookCard));
}
function browse(words = '') { form.reset(); q.value = words; refresh(); scrollTo({ top: 0, behavior: 'auto' }); $('#count').focus({ preventScroll: true }); }
form.addEventListener('input', () => { refresh(); if (scrollY > 200) scrollTo(0, 0); });
form.addEventListener('submit', (e) => { e.preventDefault(); $('#count').focus({ preventScroll: true }); });
$('#clear').addEventListener('click', () => { form.reset(); refresh(); q.focus(); });
addEventListener('browse', (e) => browse(e.detail));

// --- the address bar decides which book is open: #technique-id, or #shelf-id
let opener = null;
function route() {
  const id = location.hash.slice(1), book = byId.get(id), cat = categoryById.get(id);
  if (book) { if (!$('dialog.open').open) opener = document.activeElement; openDetail(book); document.title = `${book.name} · ${title}`; return; }
  if (cat && !$('#results').hidden) { form.reset(); refresh(); }
  closeDetail();
  if (cat) { $(`#${id}`).scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); $(`#${id}-title`).focus({ preventScroll: true }); }
}
mountDetail(() => {
  document.title = title;
  if (byId.has(location.hash.slice(1))) history.replaceState(null, '', '#');
  if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
});
addEventListener('hashchange', route);
route();
