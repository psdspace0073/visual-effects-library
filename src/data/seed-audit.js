// Terms from list.md that deliberately have no book of their own, with the reason.
// Everything else in the list is a book or an alias of one; `npm test` checks that nothing was lost.
const umbrella = 'Names a whole discipline, not one technique. It is represented by a shelf.';
const operation = 'An everyday modeling or production step without a single visible before and after.';
const shot = 'A camera position. Any subject can use it, so there is no underlying technique to compare.';
const trade = 'Names an industry or practice, not a visual technique.';

export default {
  'Procedural Modeling': umbrella, 'Procedural Generation': umbrella, 'Rule-Based Generation': umbrella,
  'Geometry Nodes': 'A Blender feature for building many of the techniques on the first shelf.',
  'Node-based procedural workflows': 'A way of working in software, not a visual result.',
  'Spline-Based Modeling': operation, 'Curve-guided geometry': operation, 'Texture Atlasing': 'Saves memory and draw calls. The picture should look the same.',
  'UV Mapping': operation, 'Triplanar Mapping': 'A projection method that avoids UV seams. Useful, but the good result is simply no visible fault.', 'Decal Mapping': operation,
  'Surface Tension': 'One force inside a fluid solver. See Smoothed Particle Hydrodynamics.', 'Buoyancy Simulation': 'One force inside a fluid solver. See Stable Fluids and Vorticity Confinement.',
  'Root System Modeling': 'The same growth algorithm as Space Colonization, run underground.', 'Environmental Integration': umbrella, 'Adaptive Reuse': 'An architectural practice, not a rendering or modeling technique.',
  'Lens Breathing': 'A slight zoom while focusing. It is visible only in motion and usually avoided.',
  'Visual Continuity': 'A property of a sequence of images. It cannot be shown in a single comparison.',
  'Dutch angle': shot, 'Over-the-shoulder shot': shot, "Bird's-eye view": shot, "Worm's-eye view": shot, 'Three-quarter perspective': shot, 'Orthographic projection': shot, 'Isometric projection': shot,
  'Game development': trade, 'VFX': trade, 'Industrial design': trade, 'Architecture': trade, 'Photography': trade, 'Animation': trade, 'Scientific visualization': trade, 'Digital art': trade,
  'Typography and graphic design': 'Outside the scope of this shop: its techniques concern letterforms and layout.', 'Sound design': 'Not visual.',
};
