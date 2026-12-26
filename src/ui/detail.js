import { byId, categoryById, levels, techniques } from '../data/index.js';
import { h, calm } from './dom.js';
import { compare } from './compare.js';
import { kinds } from './book.js';
import { stage } from '../engine/stage.js';

const dialog = h('dialog', { class: 'open', 'aria-labelledby': 'open-title' });
let running = null, onclosed = () => {};

export function mountDetail(closed) {
  onclosed = closed;
  document.body.append(dialog);
  dialog.addEventListener('close', () => { running?.stop(); running = null; dialog.replaceChildren(); onclosed(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // the backdrop
}
export const closeDetail = () => dialog.open && dialog.close();

const part = (title, ...body) => h('section', { class: 'part' }, h('h3', {}, title), ...body);

function promptBlock(text) {
  const words = h('blockquote', {}, text), status = h('span', { role: 'status', class: 'copied' });
  const copy = h('button', { type: 'button', class: 'plain', onclick: async () => {
    try { await navigator.clipboard.writeText(text); status.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(words); status.textContent = 'Selected. Press Ctrl or Cmd + C to copy.'; }
  } }, 'Copy prompt');
  return part('Ready-to-use prompt', words, h('div', { class: 'copy-row' }, copy, status));
}

function relatedShelf(book) {
  const books = book.related.map((id) => byId.get(id));
  return h('section', { class: 'related' }, h('h3', {}, 'Related books'),
    h('ul', {}, books.map((b) => h('li', {}, h('a', { href: `#${b.id}`, class: 'small-book', style: `--cloth:${b.cloth}` },
      h('span', { class: 'thumb' }, h('img', { src: `plates/${b.id}.webp`, alt: '', width: 640, height: 960, loading: 'lazy' })),
      h('span', { class: 'small-name' }, b.name), h('span', { class: 'small-cat' }, categoryById.get(b.category).name))))));
}

export function openDetail(book) {
  running?.stop();
  const cat = categoryById.get(book.category), i = techniques.indexOf(book), near = (d) => techniques[(i + d + techniques.length) % techniques.length];
  const cmp = compare(book, { eager: true, onsplit: (s) => running?.split(s) });
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  cmp.el.querySelector('.before').after(canvas);
  const state = h('span', { class: 'run-state' }, 'Preparing the live version');
  const play = h('button', { type: 'button', class: 'plain', onclick: () => label(running.toggle()) });
  const again = h('button', { type: 'button', class: 'plain', onclick: () => { running.restart(); label(true); } }, 'Start over');
  const label = (on) => { play.textContent = on ? 'Pause motion' : 'Play motion'; };
  const controls = h('div', { class: 'run', }, state);

  dialog.replaceChildren(h('div', { class: 'spread' },
    h('div', { class: 'ribbon' },
      h('a', { class: 'plain', href: `#${near(-1).id}`, 'aria-label': `Previous book: ${near(-1).name}` }, 'Previous'),
      h('a', { class: 'plain', href: `#${near(1).id}`, 'aria-label': `Next book: ${near(1).name}` }, 'Next'),
      h('button', { type: 'button', class: 'plain close', onclick: () => dialog.close() }, 'Close')),
    h('div', { class: 'page page-left' },
      h('header', {},
        h('p', { class: 'open-cat' }, h('a', { href: `#${cat.id}` }, cat.name), ` · ${book.sub}`),
        h('h2', { id: 'open-title', tabindex: '-1' }, book.name),
        h('p', { class: 'open-line' }, book.line)),
      h('figure', {}, cmp.el, controls,
        h('figcaption', {}, h('b', { class: `badge kind-${book.demo.kind}` }, kinds[book.demo.kind]), ' ', book.demo.note)),
      h('dl', { class: 'facts' },
        h('div', {}, h('dt', {}, 'Level'), h('dd', {}, levels[book.level])),
        h('div', {}, h('dt', {}, 'Used in'), h('dd', {}, book.apps.join(', '))),
        h('div', {}, h('dt', {}, 'Themes'), h('dd', {}, book.tags.map((t) => h('button', { type: 'button', class: 'theme', onclick: () => { dialog.close(); dispatchEvent(new CustomEvent('browse', { detail: t })); } }, t)))),
        book.ref && h('div', {}, h('dt', {}, 'Source'), h('dd', {}, h('a', { href: book.ref[1], target: '_blank', rel: 'noopener' }, book.ref[0]))))),
    h('div', { class: 'page page-right' },
      part('What it is', h('p', {}, book.what)),
      part('What it changes', h('p', { class: 'swap' }, book.change), h('p', {}, book.impact)),
      part('How it works', h('p', {}, book.how)),
      part('When to use it', h('p', {}, book.when)),
      promptBlock(book.prompt)),
    relatedShelf(book)));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('#open-title').focus({ preventScroll: true });

  running = stage(book.id, canvas, {
    moving: !calm.matches,
    onready() {
      cmp.el.classList.add('is-live');
      state.textContent = running.live ? 'Running live in this page' : 'Drawn live in this page';
      if (running.live) { label(running.playing); controls.append(play, again); }
    },
    onfail() { cmp.el.classList.remove('is-live'); state.textContent = 'Showing the printed plate. The live version needs WebGL 2.'; play.remove(); again.remove(); },
  });
}
