// Foil ornament for each shelf, as a repeating 48 x 48 tile.
const paths = {
  triangles: '<path d="M0 48L24 0L48 48ZM12 24H36L24 48Z"/>',
  spheres: '<circle cx="24" cy="24" r="17"/><path d="M12 20a13 13 0 0 1 9-9"/><circle cx="0" cy="0" r="6"/><circle cx="48" cy="0" r="6"/><circle cx="0" cy="48" r="6"/><circle cx="48" cy="48" r="6"/>',
  rays: '<path d="M24 0V48M0 0L48 48M48 0L0 48M0 24H48M12 0L36 48M36 0L12 48"/>',
  waves: '<path d="M0 12q12-12 24 0t24 0M0 28q12-12 24 0t24 0M0 44q12-12 24 0t24 0"/>',
  leaves: '<path d="M24 46C8 34 8 16 24 2C40 16 40 34 24 46ZM24 2V46M24 34L14 26M24 34L34 26M24 22L16 15M24 22L32 15"/>',
  arches: '<path d="M4 48V24a20 20 0 0 1 40 0V48M12 48V25a12 12 0 0 1 24 0V48M0 48H48"/>',
  aperture: '<circle cx="24" cy="24" r="20"/><path d="M24 4L35 30M41 14L24 37M41 34L13 34M24 44L13 18M7 34L24 11M7 14L35 14"/>',
  strata: '<path d="M0 6q24 6 48 0M0 13q24 5 48 0M0 22q24 7 48 0M0 34q24 5 48 0M0 44q24 4 48 0"/>',
  halftone: '<g fill="#efd59b" stroke="none"><circle cx="6" cy="6" r="4.4"/><circle cx="22" cy="6" r="3.2"/><circle cx="38" cy="6" r="2"/><circle cx="6" cy="22" r="3.2"/><circle cx="22" cy="22" r="2"/><circle cx="38" cy="22" r="1.2"/><circle cx="6" cy="38" r="2"/><circle cx="22" cy="38" r="1.2"/><circle cx="38" cy="38" r="3.2"/></g>',
  orbits: '<ellipse cx="24" cy="24" rx="21" ry="8"/><ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(120 24 24)"/>',
  weave: '<path d="M0 6H24M0 12H24M0 18H24M30 0V24M36 0V24M42 0V24M6 24V48M12 24V48M18 24V48M24 30H48M24 36H48M24 42H48"/>',
  wheel: '<circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="9"/><path d="M24 4V15M24 33V44M4 24H15M33 24H44M10 10L18 18M30 30L38 38M38 10L30 18M18 30L10 38"/>',
  burst: '<path d="M24 2L28 20L46 24L28 28L24 46L20 28L2 24L20 20Z"/><path d="M0 0L6 6M48 0L42 6M0 48L6 42M48 48L42 42"/>',
  thirds: '<path d="M3 3H45V45H3ZM17 3V45M31 3V45M3 17H45M3 31H45"/>',
  arcs: '<path d="M0 44Q10-6 22 44Q29 14 36 44Q42 28 48 44"/>',
  contours: '<path d="M24 5C40 4 45 17 42 28S28 45 17 42S2 27 6 16S16 5 24 5ZM24 13C33 12 37 20 34 27S25 36 19 34S11 26 14 20S19 13 24 13ZM24 21q5 0 4 4t-7 3t0-7Z"/>',
};
export const motif = (name) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="none" stroke="#efd59b" stroke-width="1.1">${paths[name]}</svg>`)}")`;
