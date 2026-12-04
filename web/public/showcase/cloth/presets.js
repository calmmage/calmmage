// Shared presets, material catalogue, dyes, cutouts, placements, and weather definitions
// Ported from NotchBanner v1.0–v1.4 + Nov 24–28 local Banner Studio builds.

export const DYES = [
  { id: 'garnet',  label: 'Garnet',   idx: 1, hex: '#8b2330', rgb: [0.545, 0.137, 0.188] },
  { id: 'black',   label: 'Obsidian', idx: 0, hex: '#1e1f24', rgb: [0.118, 0.122, 0.141] },
  { id: 'pine',    label: 'Pine',     idx: 2, hex: '#1a563b', rgb: [0.102, 0.337, 0.231] },
  { id: 'midnight',label: 'Midnight', idx: 3, hex: '#1e3264', rgb: [0.118, 0.196, 0.392] },
  { id: 'ivory',   label: 'Ivory',    idx: 4, hex: '#cbb68a', rgb: [0.796, 0.714, 0.541] },
];

export const PLACEMENTS = [
  { id: 'center', label: 'Center', tip: 'Classic centered hanging curtain' },
  { id: 'split',  label: 'Split',  tip: 'Two independent panels split down the middle' },
  { id: 'left',   label: 'Left',   tip: 'Left edge curtain, outer hem pinned' },
  { id: 'right',  label: 'Right',  tip: 'Right edge curtain, outer hem pinned' },
  { id: 'sides',  label: 'Sides',  tip: 'Paired edge curtains framing both sides' },
];

export const CUTOUTS = [
  { id: 'none',        shaderId: 0, label: 'Straight' },
  { id: 'swallowtail', shaderId: 1, label: 'Swallowtail' },
  { id: 'pointed',     shaderId: 2, label: 'Pointed' },
  { id: 'arch',        shaderId: 3, label: 'Arched' },
  { id: 'waves',       shaderId: 4, label: 'Scalloped' },
];

export const WEATHERS = [
  { id: 'clear',   label: 'Clear',   windMult: 1.0 },
  { id: 'leaves',  label: 'Leaves',  windMult: 1.05 },
  { id: 'sakura',  label: 'Sakura',  windMult: 0.78 },
  { id: 'storm',   label: 'Storm',   windMult: 1.65 },
  { id: 'snow',    label: 'Snow',    windMult: 0.72 },
  { id: 'sand',    label: 'Sand',    windMult: 1.4 },
  { id: 'tornado', label: 'Tornado', windMult: 1.75 },
  { id: 'embers',  label: 'Embers',  windMult: 0.9 },
];

export const STRAND_SPACINGS = [
  { id: 'coarse', label: 'Coarse', repeats: 14 },
  { id: 'medium', label: 'Medium', repeats: 24 },
  { id: 'fine',   label: 'Fine',   repeats: 38 },
  { id: 'dense',  label: 'Dense',  repeats: 56 },
  { id: 'gauze',  label: 'Gauze',  repeats: 84 },
];

export const RESOLUTIONS = [
  { id: 'standard', label: 'Standard', cols: 38, rows: 44 },
  { id: 'fine',     label: 'Fine',     cols: 50, rows: 56 },
  { id: 'ultra',    label: 'Ultra',    cols: 62, rows: 68 },
];

// Style IDs match the WebGL2 fragment shader dispatch.
export const STYLES = [
  // Classic & Velvet
  {
    id: 'velvet-robe', shaderId: 0, group: 'Classic & Velvet', label: 'Embroidered Velvet',
    defaultDye: 'garnet', backdrop: 'dark', model: 'velvet',
    mass: 0.24, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true,
    note: '4K micro-pile theater velvet, damask weave & gold crest',
  },
  {
    id: 'silk-mantle', shaderId: 1, group: 'Classic & Velvet', label: 'Calmmage Silk',
    defaultDye: 'garnet', backdrop: 'light', model: 'velvet',
    mass: 0.13, drag: 0.988, alpha: 1.0, hasAlive: false, hasScale: false,
    note: 'Original printed crimson-and-gold silk mantle',
  },
  {
    id: 'linen-mantle', shaderId: 2, group: 'Classic & Velvet', label: 'Natural Linen',
    defaultDye: 'ivory', backdrop: 'light', model: 'velvet',
    mass: 0.28, drag: 0.979, alpha: 1.0, hasAlive: false, hasScale: false,
    note: 'Heavy matte woven linen with ink print',
  },
  {
    id: 'teal-silk', shaderId: 3, group: 'Classic & Velvet', label: 'Teal & Gold Silk',
    defaultDye: 'pine', backdrop: 'dark', model: 'velvet',
    mass: 0.14, drag: 0.988, alpha: 1.0, hasAlive: true, hasScale: true,
    note: 'Iridescent teal silk with gold star crest',
  },

  // Woven & Net (v1.3)
  {
    id: 'open-net', shaderId: 8, group: 'Woven & Net', label: 'Open Net',
    defaultDye: 'garnet', backdrop: 'dark', model: 'tension',
    mass: 0.085, drag: 0.985, alpha: 1.0, hasStrands: true, hasScale: true,
    note: 'Transparent bias-cut diamond mesh — grab & slice strands',
  },
  {
    id: 'grid-cloth', shaderId: 9, group: 'Woven & Net', label: 'Grid Cloth',
    defaultDye: 'midnight', backdrop: 'dark', model: 'velvet',
    mass: 0.18, drag: 0.984, alpha: 1.0, hasStrands: true, hasScale: true,
    note: 'Woven yarn lattice over deep theater velvet',
  },
  {
    id: 'gold-twill', shaderId: 10, group: 'Woven & Net', label: 'Gold Twill',
    defaultDye: 'black', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.983, alpha: 1.0, hasStrands: true, hasScale: true,
    note: 'Three-over-one metallic gold thread twill',
  },
  {
    id: 'silver-herringbone', shaderId: 11, group: 'Woven & Net', label: 'Silver Herringbone',
    defaultDye: 'midnight', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.983, alpha: 1.0, hasStrands: true, hasScale: true,
    note: 'Reversing chevron metallic silver weave',
  },

  // Metal Experiments (Nov 24)
  {
    id: 'chainmail', shaderId: 12, group: 'Metal Experiments', label: 'Chainmail',
    defaultDye: 'black', backdrop: 'dark', model: 'tension',
    mass: 0.34, drag: 0.978, alpha: 1.0, hasScale: true,
    note: 'Interlocked inclined steel rings with real open gaps',
  },
  {
    id: 'scales', shaderId: 13, group: 'Metal Experiments', label: 'Overlapping Scales',
    defaultDye: 'garnet', backdrop: 'dark', model: 'velvet',
    mass: 0.36, drag: 0.976, alpha: 1.0, hasScale: true,
    note: 'Stamped bronze & brass plates lit individually',
  },
  {
    id: 'goldwork', shaderId: 14, group: 'Metal Experiments', label: 'Bullion Sunburst',
    defaultDye: 'midnight', backdrop: 'dark', model: 'velvet',
    mass: 0.26, drag: 0.983, alpha: 1.0, hasScale: true,
    note: 'Couched 18-ray gold wire medallion on dark cloth',
  },
  {
    id: 'brushed-steel', shaderId: 15, group: 'Metal Experiments', label: 'Brushed Steel',
    defaultDye: 'black', backdrop: 'dark', model: 'velvet',
    mass: 0.30, drag: 0.980, alpha: 1.0, hasScale: true,
    note: 'Anisotropic brushed steel sheet finish',
  },
  {
    id: 'hammered-copper', shaderId: 16, group: 'Metal Experiments', label: 'Hammered Copper',
    defaultDye: 'garnet', backdrop: 'dark', model: 'velvet',
    mass: 0.30, drag: 0.980, alpha: 1.0, hasScale: true,
    note: 'Hand-planished copper facets catching studio light',
  },

  // Glass Studies (Nov 24)
  {
    id: 'rose-window', shaderId: 17, group: 'Stained Glass', label: 'Rose Window',
    defaultDye: 'midnight', backdrop: 'dark', model: 'velvet',
    mass: 0.26, drag: 0.982, alpha: 0.95, hasAlive: true, hasScale: true,
    note: 'Gothic stained glass rose & lancets in lead cames',
  },
  {
    id: 'dalle-de-verre', shaderId: 18, group: 'Stained Glass', label: 'Dalle de Verre',
    defaultDye: 'pine', backdrop: 'dark', model: 'velvet',
    mass: 0.28, drag: 0.981, alpha: 0.94, hasAlive: true, hasScale: true,
    note: 'Chiseled Voronoi cast glass slabs with conchoidal bevels',
  },
  {
    id: 'dichroic-fins', shaderId: 19, group: 'Stained Glass', label: 'Dichroic Fins',
    defaultDye: 'midnight', backdrop: 'dark', model: 'tension',
    mass: 0.16, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true,
    note: 'Dual-rack suspended iridescent interference glass blades',
  },

  // Alive 8K Math & Fractals (Nov 28 Quality Standard)
  {
    id: 'alive-notebook', shaderId: 20, group: 'Alive 8K Math', label: 'Alive Math Notebook',
    defaultDye: 'black', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true,
    note: '16 live morphing 1px Retina mathematical mini-diagrams on velvet',
  },
  {
    id: 'live-julia', shaderId: 21, group: 'Alive 8K Math', label: 'Live Julia Fractal',
    defaultDye: 'midnight', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true,
    note: 'Analytic DE 1px hairline Julia lace + 4 pulsating spearheads',
  },
  {
    id: 'live-mandelbrot', shaderId: 22, group: 'Alive 8K Math', label: 'Live Mandelbrot',
    defaultDye: 'black', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true,
    note: 'Seahorse Valley zoom filigree + 3 cardioid beacon spearheads',
  },
  {
    id: 'live-koch', shaderId: 23, group: 'Alive 8K Math', label: 'Koch Snowflake',
    defaultDye: 'pine', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true,
    note: 'Counter-rotating nested Koch iterations + 6 orbiting spearheads',
  },
  {
    id: 'poincare-atlas', shaderId: 24, group: 'Alive 8K Math', label: 'Poincaré Hyperbolic',
    defaultDye: 'midnight', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true,
    note: 'Hyperbolic {7,3} Escher disk with Möbius isometry drift',
  },
  {
    id: 'chladni-plates', shaderId: 25, group: 'Alive 8K Math', label: 'Chladni Resonance',
    defaultDye: 'garnet', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true,
    note: 'Vibrating acoustic nodal lines morphing across harmonic modes',
  },
  {
    id: 'penrose-crystal', shaderId: 26, group: 'Alive 8K Math', label: 'Penrose Quasicrystal',
    defaultDye: 'black', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true,
    note: '5-fold golden-ratio aperiodic filigree & girih strapwork',
  },
  {
    id: 'billiard-caustics', shaderId: 27, group: 'Alive 8K Math', label: 'Billiard Caustics',
    defaultDye: 'garnet', backdrop: 'dark', model: 'velvet',
    mass: 0.22, drag: 0.986, alpha: 1.0, hasAlive: true, hasScale: true, hasDetail: true, hasFade: true,
    note: 'Shape-adaptive live caustic rays & 4 pulsating white spearheads',
  },
];

export const STYLE_BY_ID = Object.fromEntries(STYLES.map((s) => [s.id, s]));
export const DYE_BY_ID = Object.fromEntries(DYES.map((d) => [d.id, d]));
export const CUTOUT_BY_ID = Object.fromEntries(CUTOUTS.map((c) => [c.id, c]));
export const WEATHER_BY_ID = Object.fromEntries(WEATHERS.map((w) => [w.id, w]));
export const STRAND_BY_ID = Object.fromEntries(STRAND_SPACINGS.map((s) => [s.id, s]));
export const RESOLUTION_BY_ID = Object.fromEntries(RESOLUTIONS.map((r) => [r.id, r]));

export function hexToRgb(hex) {
  const clean = (hex || '#8b2330').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
