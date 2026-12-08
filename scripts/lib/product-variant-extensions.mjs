export const GALLERY_WRAP_40X60 = Object.freeze({
  finish: 'Gallery Wrap',
  size: '40x60',
  price: '1500.00',
  whccProductRef: 'gallery-wrap',
  whccSelections: Object.freeze({
    size: '40x60',
    canvas_type: 'premium_fine_art',
    depth: '2_1_2in',
    protection: 'semi_gloss',
    gallery_wrap_edge: 'black_edge',
    all_hanging_hardware: 'sawtooth_hangers_bumpers_paper_backing',
  }),
});

export const PAPER_PRINT_LUSTRE_12X18 = Object.freeze({
  finish: 'Paper Print - Lustre',
  size: '12x18',
  price: '75.00',
  whccProductRef: 'photo-print',
  requiresVariantSource: true,
  whccSelections: Object.freeze({
    size: '12x18',
    printing_material: 'paper',
    surface: 'lustre',
    dynamic_borders: 'no',
    dynamic_layout: 'no',
    mounting: 'no',
    finishing: 'no',
    texture: 'no',
  }),
});

export const PAPER_PRINT_PHOTO_RAG_12X18 = Object.freeze({
  finish: 'Paper Print - Photo Rag Matte',
  size: '12x18',
  price: '100.00',
  whccProductRef: 'fine-art-print',
  requiresVariantSource: true,
  whccSelections: Object.freeze({
    size: '12x18',
    paper: 'photo_rag_matte',
    dynamic_borders: 'no',
    dynamic_layout: 'no',
    mounting: 'no',
  }),
});

export const PAPER_PRINT_12X18 = Object.freeze([
  PAPER_PRINT_LUSTRE_12X18,
  PAPER_PRINT_PHOTO_RAG_12X18,
]);

export const PRODUCT_VARIANT_EXTENSIONS = Object.freeze({
  'a-garden-forged-in-fire': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'galadriel-s-path': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'times-square': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'vertical-sailboat': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'plane-and-sunburst': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'a-landscape-twice-told': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'bass-harbor-lighthouse': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'bermuda-sunset': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'brooklyn-bridge-wires': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'capitola-wharf': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'christine-falls': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'couple-under-sunset-robert-moses-2-21-26': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'river-hdr': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'reeds-against-sky': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'jenne-farm-classic': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'life-finds-a-way': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'lower-antelope-canyon-wide': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'molton-barn-apen-glow1': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'stream-in-woods': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'sunrise-at-wonderland': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'the-architecture-of-eternity': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'where-the-wind-can-wait': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'prominence': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'dance-of-the-banff-birches': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'enchantment-wide': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'fallingwater': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'fire-and-light': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'frank-melville-mist': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'west-meadow-sunset-reflection-12-3-25': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'west-meadow-fire-sunset': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'gamecock-cottage': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'quiet-defiance': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'morrainelake-canoes-focus-stacked': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'flight-of-the-pelicans': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'moonrise-over-yosemite-valley': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'path-into-the-woods': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'bear-in-water-looking-at-me-vertical-for-frame': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'the-mall-nyc': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'the-poetry-of-water-and-stone': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'the-unhurried-west': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'an-elegy-in-amber': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'aspen-icm': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'ascending-toward-the-light': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'the-geometry-of-light': Object.freeze([GALLERY_WRAP_40X60]),
  'grand-central-moment': PAPER_PRINT_12X18,
  'glade-creek-grist-mill': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'bird-on-pier-color': PAPER_PRINT_12X18,
  'democrat-point-bw': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'washington-monument-framed': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
  'whale-tail': Object.freeze([...PAPER_PRINT_12X18, GALLERY_WRAP_40X60]),
});

export function variantsForProduct(baseVariants, handle) {
  return [...baseVariants, ...(PRODUCT_VARIANT_EXTENSIONS[handle] || [])];
}
