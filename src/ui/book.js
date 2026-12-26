import { categoryById, levels } from '../data/index.js';
import { h } from './dom.js';
import { compare } from './compare.js';

export const kinds = { real: 'Working algorithm', concept: 'Illustration' };

/** A face-out book: cloth cover, inset plate with the comparison, printed label. */
export function bookCard(book) {
  const cat = categoryById.get(book.category);
  return h('li', { class: 'book-slot' },
    h('article', { class: 'book', style: `--cloth:${book.cloth}`, 'data-motif': cat.motif },
      h('div', { class: 'cover' },
        h('p', { class: 'cover-head' }, book.sub),
        compare(book).el,
        h('div', { class: 'label' },
          h('h3', {}, h('a', { class: 'open-book', href: `#${book.id}` }, book.name)),
          h('p', { class: 'line' }, book.line),
          h('p', { class: 'change' }, h('b', {}, 'What changes '), book.change)),
        h('p', { class: 'cover-foot' }, h('span', {}, levels[book.level]), h('span', { class: `kind-${book.demo.kind}` }, kinds[book.demo.kind])))));
}
