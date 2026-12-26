import geometry from './geometry.js';
import materials from './materials.js';
import lighting from './lighting.js';
import water from './water.js';
import vegetation from './vegetation.js';
import architecture from './architecture.js';
import cinematography from './cinematography.js';
import atmosphere from './atmosphere.js';
import post from './post.js';
import simulation from './simulation.js';
import micro from './micro.js';
import color from './color.js';
import vfx from './vfx.js';
import composition from './composition.js';
import animation from './animation.js';
import scivis from './scivis.js';

/** Shelves in shop order. cloth: the binding colors that rotate along the shelf. */
export const categories = [
  { id: 'geometry', name: 'Procedural Geometry', short: 'Geometry', cloth: ['#2f4b46', '#3d5c4a', '#27403f'], motif: 'triangles', text: 'Forms that are grown, solved or computed instead of drawn: branching rules, tilings, meshes and terrain.', books: geometry },
  { id: 'materials', name: 'Materials & Surface Science', short: 'Materials', cloth: ['#6e2b26', '#7d3a2a', '#5a2428'], motif: 'spheres', text: 'What a surface does with light. The difference between metal and paint, velvet and rubber, glass and plastic.', books: materials },
  { id: 'lighting', name: 'Advanced Lighting', short: 'Lighting', cloth: ['#8a5a1c', '#9b6a24', '#74491a'], motif: 'rays', text: 'How light travels, softens, bounces and is placed. Most of the feeling of a picture is decided here.', books: lighting },
  { id: 'water', name: 'Water & Fluid Dynamics', short: 'Water', cloth: ['#1f4a5c', '#2b5f6b', '#1b3d52'], motif: 'waves', text: 'Seas, ponds, ink and spray, from a single ripple to a full solver.', books: water },
  { id: 'vegetation', name: 'Vegetation & Organic Systems', short: 'Vegetation', cloth: ['#4a5a2a', '#5a6a34', '#3a4a26'], motif: 'leaves', text: 'Plants, patterns and growth. Living things follow rules, and the rules can be borrowed.', books: vegetation },
  { id: 'architecture', name: 'Architectural Design', short: 'Architecture', cloth: ['#5d4a3a', '#6d5846', '#4d3c30'], motif: 'arches', text: 'Structure, ornament and the logic that lets a building stand and look as if it should.', books: architecture },
  { id: 'cinematography', name: 'Cinematography & Optics', short: 'Optics', cloth: ['#2b2b38', '#3a3646', '#23262f'], motif: 'aperture', text: 'What lenses, shutters and filters do to a scene before anyone edits it.', books: cinematography },
  { id: 'atmosphere', name: 'Atmospheric Effects', short: 'Atmosphere', cloth: ['#536a78', '#617784', '#465c6b'], motif: 'strata', text: 'Air made visible: haze, cloud, dust, heat and ice.', books: atmosphere },
  { id: 'post', name: 'Post-Processing', short: 'Post', cloth: ['#4d2f4a', '#5d3b56', '#40273f'], motif: 'halftone', text: 'The last steps between a finished render and a finished picture.', books: post },
  { id: 'simulation', name: 'Physical Simulation', short: 'Simulation', cloth: ['#7a4a22', '#8a5628', '#663c1d'], motif: 'orbits', text: 'Let gravity, contact and flow arrange the scene, and stop placing things by hand.', books: simulation },
  { id: 'micro', name: 'Micro-Detail & Realism', short: 'Micro-Detail', cloth: ['#46525a', '#55615f', '#394549'], motif: 'weave', text: 'Scratches, dust, wear and variation. The small faults that make things believable.', books: micro },
  { id: 'color', name: 'Color Science', short: 'Color', cloth: ['#8c3a3f', '#9c4a3e', '#753039'], motif: 'wheel', text: 'How color is measured, mixed, balanced and made to agree with itself.', books: color },
  { id: 'vfx', name: 'Visual Effects & Compositing', short: 'Effects', cloth: ['#2a3a5e', '#36486c', '#22304f'], motif: 'burst', text: 'Bringing separate pictures together, and the optical spectacles that need explaining.', books: vfx },
  { id: 'composition', name: 'Composition & Art Direction', short: 'Composition', cloth: ['#8a6a4a', '#7a5c3e', '#96754f'], motif: 'thirds', text: 'Where to put things, what to leave out, and how a picture tells its story.', books: composition },
  { id: 'animation', name: 'Animation & Motion', short: 'Motion', cloth: ['#a04a2a', '#8f4024', '#ad5a34'], motif: 'arcs', text: 'Timing, weight and the way movement passes from one part to the next.', books: animation },
  { id: 'scivis', name: 'Scientific Visualization', short: 'Science', cloth: ['#2c5a55', '#366a60', '#234a47'], motif: 'contours', text: 'Honest pictures of things too large, small, fast or abstract to photograph.', books: scivis },
];

export const levels = ['', 'Introductory', 'Intermediate', 'Advanced'];
export const techniques = categories.flatMap((c) => c.books.map((b, i) => ({ ...b, category: c.id, cloth: c.cloth[i % c.cloth.length] })));
export const byId = new Map(techniques.map((t) => [t.id, t]));
export const categoryById = new Map(categories.map((c) => [c.id, c]));

const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/colour/g, 'color').replace(/[^a-z0-9]+/g, ' ').trim();
const index = techniques.map((t) => ({ t, name: ` ${fold(t.name)}`, near: ` ${fold([...t.aliases, ...t.tags, t.sub, categoryById.get(t.category).name].join(' '))}`, text: ` ${fold([t.line, t.change, t.what, t.when, t.apps.join(' ')].join(' '))}` }));

/** Every word must begin a word somewhere in the entry. Matches in names rank above tags, then descriptions. */
export function search(query = '', { category = '', level = 0 } = {}) {
  const words = fold(query).split(' ').filter(Boolean);
  return index
    .filter(({ t }) => (!category || t.category === category) && (!level || t.level === level))
    .map((e) => ({ t: e.t, score: words.reduce((s, w) => { const k = e.name.includes(` ${w}`) ? 6 : e.near.includes(` ${w}`) ? 3 : e.text.includes(` ${w}`) ? 1 : -99; return s + k; }, 0) }))
    .filter((r) => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.t);
}
