/** Defaults and normalizers for rich product detail pages (sizes, fabric, colors, measurements). */

const SIZE_PRESETS = {
  women: ['XS', 'S', 'M', 'L', 'XL'],
  men: ['46', '48', '50', '52', '54', '56'],
  kids: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'],
  shoes: ['36', '37', '38', '39', '40', '41', '42', '43'],
  bags: ['One Size'],
  watches: ['One Size'],
  jewelry: ['One Size'],
  fragrance: ['50 ml', '100 ml', '200 ml'],
  beauty: ['30 ml', '50 ml', '100 ml'],
  accessories: ['One Size'],
  home: ['One Size'],
  tech: ['One Size'],
  leisure: ['S', 'M', 'L', 'XL'],
  supplements: ['250 g', '500 g', '1 kg'],
  art: ['One Size']
}

const FABRIC_HINTS = {
  women: 'Premium couture fabric',
  men: 'Fine wool / silk blend',
  kids: 'Soft breathable cotton',
  shoes: 'Calf leather',
  bags: 'Full-grain leather',
  watches: 'Sapphire crystal & stainless steel',
  jewelry: '18k gold / certified gemstones',
  fragrance: 'Eau de parfum concentrate',
  beauty: 'Prestige formula',
  accessories: 'Fine leather / precious metal',
  home: 'Designer material',
  tech: 'Aerospace-grade materials',
  leisure: 'Technical performance fabric',
  supplements: 'Clinically tested ingredients',
  art: 'Museum-grade materials'
}

const MEASURE_PRESETS = {
  women: { length: '120 cm', bust: '90 cm', waist: '72 cm', hips: '98 cm', shoulder: '39 cm', sleeve: '58 cm' },
  men: { length: '74 cm', chest: '104 cm', waist: '88 cm', hips: '102 cm', shoulder: '46 cm', back: '72 cm', sleeve: '64 cm' },
  kids: { height: '116 cm', chest: '60 cm', waist: '56 cm', length: '52 cm' },
  shoes: { insole: '26 cm', heel: '3 cm', width: '9.5 cm', shaftHeight: '10 cm' },
  bags: { length: '32 cm', width: '14 cm', depth: '22 cm', strap: '110–130 cm', handleDrop: '12 cm', weight: '1.1 kg' },
  watches: { caseSize: '40 mm', thickness: '10 mm', strap: '20 mm', lugWidth: '20 mm', weight: '120 g' },
  jewelry: { length: '45 cm', width: '2 mm', weight: '8 g' },
  fragrance: { volume: '100 ml', concentration: 'Eau de parfum' },
  beauty: { volume: '50 ml', weight: '75 g' },
  accessories: { length: '110 cm', width: '4 cm' },
  home: { dimensions: '45×45×60 cm', height: '60 cm', width: '45 cm', weight: '3 kg' },
  tech: { dimensions: '15×8×2 cm', weight: '200 g' },
  leisure: { dimensions: '60×30×15 cm', weight: '1.2 kg' },
  supplements: { netWeight: '500 g', servings: '30' },
  art: { dimensions: '80×60 cm', frame: '5 cm', weight: '2 kg' }
}

/**
 * Automation: picking a type-attribute option auto-fills typical measurements.
 * Shape: { category: { attrKey: { option: { measureKey: value } } } }
 */
export const AUTO_MEASUREMENTS = {
  bags: {
    bagType: {
      handbag: { length: '32 cm', width: '14 cm', depth: '24 cm', strap: '85–95 cm', handleDrop: '12 cm', weight: '1.1 kg' },
      tote: { length: '38 cm', width: '15 cm', depth: '30 cm', strap: '55–65 cm', handleDrop: '22 cm', weight: '900 g' },
      clutch: { length: '27 cm', width: '4 cm', depth: '15 cm', strap: 'Chain 120 cm', handleDrop: '—', weight: '450 g' },
      crossbody: { length: '24 cm', width: '8 cm', depth: '17 cm', strap: '120–140 cm', handleDrop: '—', weight: '700 g' },
      backpack: { length: '30 cm', width: '14 cm', depth: '40 cm', strap: '45–85 cm', handleDrop: '8 cm', weight: '1.2 kg' },
      topHandle: { length: '35 cm', width: '16 cm', depth: '26 cm', strap: '90–105 cm', handleDrop: '10 cm', weight: '1.3 kg' }
    }
  },
  watches: {
    movement: {
      automatic: { thickness: '12 mm', weight: '145 g' },
      quartz: { thickness: '8 mm', weight: '95 g' },
      manual: { thickness: '9 mm', weight: '115 g' },
      smart: { thickness: '11 mm', weight: '55 g' }
    }
  },
  shoes: {
    shoeType: {
      sneakers: { heel: '3 cm', shaftHeight: '8 cm' },
      heels: { heel: '9 cm', shaftHeight: '7 cm' },
      loafers: { heel: '2 cm', shaftHeight: '6 cm' },
      boots: { heel: '4 cm', shaftHeight: '18 cm' },
      sandals: { heel: '2 cm', shaftHeight: '—' },
      oxford: { heel: '3 cm', shaftHeight: '7 cm' }
    }
  },
  kids: {
    ageGroup: {
      baby: { height: '80 cm', chest: '50 cm', waist: '48 cm', length: '40 cm' },
      toddler: { height: '98 cm', chest: '55 cm', waist: '52 cm', length: '44 cm' },
      kids: { height: '134 cm', chest: '66 cm', waist: '60 cm', length: '54 cm' },
      teens: { height: '160 cm', chest: '80 cm', waist: '66 cm', length: '64 cm' }
    }
  },
  supplements: {
    form: {
      powder: { netWeight: '500 g', servings: '25' },
      capsules: { netWeight: '90 capsules', servings: '45' },
      gummies: { netWeight: '60 gummies', servings: '30' },
      liquid: { netWeight: '500 ml', servings: '33' },
      tablets: { netWeight: '120 tablets', servings: '60' }
    }
  }
}

/** Categories whose size codes carry real body measurements (size details editor). */
const SIZED_CATEGORIES = ['women', 'men', 'kids', 'shoes', 'leisure']

/**
 * Per-category structured attributes — select options shown in the admin
 * product form (add + edit) and rendered on the product detail page.
 * Option values are stable ids localized via productDetails.opt.* keys.
 */
export const ATTRIBUTE_PRESETS = {
  women: [
    { key: 'fit', options: ['slim', 'regular', 'oversized', 'relaxed'] },
    { key: 'occasion', options: ['daily', 'evening', 'formal', 'casual'] },
    { key: 'neckline', options: ['vNeck', 'crewNeck', 'squareNeck', 'offShoulder', 'highNeck', 'halter'] },
    { key: 'sleeveStyle', options: ['sleeveless', 'shortSleeve', 'threeQuarter', 'longSleeve', 'bell'] },
    { key: 'pattern', options: ['solid', 'striped', 'checkered', 'printed', 'embroidered'] },
    { key: 'care', options: ['dryClean', 'handWash', 'machineWash'] },
    { key: 'season', options: ['allSeason', 'summer', 'winter', 'midSeason'] }
  ],
  men: [
    { key: 'fit', options: ['slim', 'regular', 'oversized', 'relaxed'] },
    { key: 'occasion', options: ['daily', 'evening', 'formal', 'casual'] },
    { key: 'collar', options: ['classic', 'mandarin', 'buttonDown', 'spread', 'polo'] },
    { key: 'sleeveStyle', options: ['shortSleeve', 'threeQuarter', 'longSleeve'] },
    { key: 'pattern', options: ['solid', 'striped', 'checkered', 'printed'] },
    { key: 'care', options: ['dryClean', 'handWash', 'machineWash'] },
    { key: 'season', options: ['allSeason', 'summer', 'winter', 'midSeason'] }
  ],
  kids: [
    { key: 'ageGroup', options: ['baby', 'toddler', 'kids', 'teens'] },
    { key: 'occasion', options: ['daily', 'school', 'occasionWear', 'sleepwear', 'sports'] },
    { key: 'pattern', options: ['solid', 'printed', 'striped', 'character', 'embroidered'] },
    { key: 'care', options: ['machineWash', 'handWash'] },
    { key: 'season', options: ['allSeason', 'summer', 'winter', 'midSeason'] }
  ],
  shoes: [
    { key: 'shoeType', options: ['sneakers', 'heels', 'loafers', 'boots', 'sandals', 'oxford', 'mules', 'espadrilles'] },
    { key: 'heelType', options: ['flat', 'block', 'stiletto', 'wedge', 'platform'] },
    { key: 'closure', options: ['laces', 'slipOn', 'zip', 'velcro', 'buckle'] },
    { key: 'toeShape', options: ['round', 'pointed', 'square', 'open', 'almond'] },
    { key: 'occasion', options: ['daily', 'formal', 'sport', 'evening', 'travel'] }
  ],
  bags: [
    { key: 'bagType', options: ['handbag', 'tote', 'clutch', 'crossbody', 'backpack', 'topHandle', 'hobo', 'bucket', 'beltBag'] },
    { key: 'closure', options: ['zip', 'magnetic', 'lock', 'flap', 'open', 'drawstring'] },
    { key: 'strapType', options: ['adjustable', 'detachable', 'chain', 'fixed', 'none'] },
    { key: 'occasion', options: ['daily', 'evening', 'travel', 'work'] }
  ],
  watches: [
    { key: 'movement', options: ['automatic', 'quartz', 'manual', 'smart', 'solar'] },
    { key: 'display', options: ['analog', 'digital', 'hybrid'] },
    { key: 'complication', options: ['none', 'chronograph', 'date', 'moonPhase', 'gmt', 'perpetual'] },
    { key: 'waterResistance', options: ['none', '30m', '50m', '100m', '200m', '300m+'] },
    { key: 'glass', options: ['sapphire', 'mineral', 'acrylic', 'hardlex'] },
    { key: 'bandType', options: ['leather', 'steel', 'gold', 'rubber', 'ceramic', 'nato', 'mesh'] }
  ],
  jewelry: [
    { key: 'material', options: ['gold18', 'gold21', 'gold24', 'silver', 'platinum', 'roseGold', 'vermeil'] },
    { key: 'gemstone', options: ['diamond', 'pearl', 'emerald', 'ruby', 'sapphire', 'amethyst', 'opal', 'none'] },
    { key: 'occasion', options: ['daily', 'bridal', 'evening', 'formal'] }
  ],
  fragrance: [
    { key: 'scentFamily', options: ['oriental', 'floral', 'woody', 'fresh', 'oud', 'musk', 'citrus', 'gourmand'] },
    { key: 'longevity', options: ['longLasting', 'moderate', 'light'] },
    { key: 'sillage', options: ['intimate', 'moderate', 'strong', 'enormous'] },
    { key: 'occasion', options: ['daily', 'evening', 'special', 'summer', 'winter', 'office'] }
  ],
  beauty: [
    { key: 'skinType', options: ['all', 'dry', 'oily', 'sensitive', 'combination', 'mature'] },
    { key: 'benefit', options: ['hydrating', 'antiAging', 'brightening', 'purifying', 'sunProtection', 'soothing', 'exfoliating'] },
    { key: 'finish', options: ['matte', 'dewy', 'satin', 'luminous', 'natural'] },
    { key: 'coverage', options: ['sheer', 'medium', 'full', 'buildable'] }
  ],
  accessories: [
    { key: 'material', options: ['leather', 'metal', 'gold', 'silver', 'titanium', 'acetate', 'silk', 'cashmere'] },
    { key: 'gender', options: ['men', 'women', 'unisex'] },
    { key: 'style', options: ['classic', 'modern', 'vintage', 'minimalist', 'statement'] },
    { key: 'occasion', options: ['daily', 'formal', 'evening', 'travel'] }
  ],
  home: [
    { key: 'room', options: ['livingRoom', 'bedroom', 'kitchen', 'dining', 'office', 'outdoor', 'bathroom', 'entryway'] },
    { key: 'material', options: ['wood', 'metal', 'crystal', 'fabric', 'marble', 'glass', 'rattan', 'velvet'] },
    { key: 'style', options: ['modern', 'classic', 'industrial', 'scandinavian', 'bohemian', 'artDeco'] },
    { key: 'assembly', options: ['readyMade', 'partial', 'required'] },
    { key: 'powerSource', options: ['electric', 'battery', 'rechargeable', 'manual', 'none'] }
  ],
  tech: [
    { key: 'connectivity', options: ['bluetooth', 'wifi', 'usb', 'wireless', 'wired', 'nfc', 'usbc'] },
    { key: 'warranty', options: ['1year', '2years', '5years', 'lifetime'] },
    { key: 'battery', options: ['builtin', 'removable', 'rechargeable', 'none'] },
    { key: 'resistance', options: ['none', 'splash', 'ip67', 'ip68'] }
  ],
  leisure: [
    { key: 'sport', options: ['golf', 'equestrian', 'skiing', 'tennis', 'fitness', 'yachting', 'padel', 'cycling'] },
    { key: 'level', options: ['beginner', 'intermediate', 'professional'] },
    { key: 'season', options: ['allSeason', 'summer', 'winter', 'midSeason'] }
  ],
  supplements: [
    { key: 'form', options: ['powder', 'capsules', 'gummies', 'liquid', 'tablets', 'softgels', 'sachets'] },
    { key: 'goal', options: ['muscle', 'energy', 'recovery', 'immunity', 'weightMgmt', 'general', 'beauty', 'joints'] },
    { key: 'diet', options: ['vegan', 'glutenFree', 'halal', 'organic', 'keto', 'sugarFree'] }
  ],
  art: [
    { key: 'medium', options: ['oil', 'acrylic', 'watercolor', 'print', 'mixed', 'sculpture', 'photography', 'digital'] },
    { key: 'style', options: ['abstract', 'classic', 'modern', 'realism', 'popArt', 'calligraphy'] },
    { key: 'edition', options: ['original', 'limitedEdition', 'openEdition'] },
    { key: 'signed', options: ['yes', 'no'] },
    { key: 'framed', options: ['yes', 'no'] }
  ]
}

const COLOR_NAMES = {
  '#b91c1c': 'Rouge',
  '#581c87': 'Amethyst',
  '#93c5fd': 'Sky',
  '#fbcfe8': 'Rose',
  '#111827': 'Noir',
  '#f8fafc': 'Ivory',
  '#1e3a8a': 'Navy',
  '#c2410c': 'Orange',
  '#ffffff': 'Blanc',
  '#000000': 'Noir'
}

export function defaultSizes(category) {
  return SIZE_PRESETS[category] || ['One Size']
}

export function defaultFabric(category, specs = []) {
  const fabricSpec = (specs || []).find((s) => /silk|wool|cashmere|leather|cotton|tulle|tweed|velvet|calf|canvas|titanium|gold/i.test(s))
  return fabricSpec || FABRIC_HINTS[category] || 'Premium materials'
}

export function defaultMeasurements(category) {
  return MEASURE_PRESETS[category] || { dimensions: 'See specifications' }
}

export function normalizeColorVariants(product) {
  if (Array.isArray(product.colorVariants) && product.colorVariants.length) {
    return product.colorVariants.map((c, i) => ({
      id: c.id || `c${i}`,
      name: c.name || COLOR_NAMES[c.hex] || c.hex || `Color ${i + 1}`,
      hex: c.hex || '#111827',
      images: c.images?.length ? c.images : [product.image, ...(product.images || [])].filter(Boolean)
    }))
  }
  const hexes = product.colors || []
  const baseImages = product.images?.length ? product.images : [product.image].filter(Boolean)
  if (!hexes.length) {
    return [{ id: 'default', name: 'Standard', hex: '#111827', images: baseImages }]
  }
  return hexes.map((hex, i) => ({
    id: `c${i}`,
    name: COLOR_NAMES[hex] || `Color ${i + 1}`,
    hex,
    // First color uses full gallery; others prefer later images when available
    images: i === 0 ? baseImages : [baseImages[Math.min(i, baseImages.length - 1)], ...baseImages.filter((_, idx) => idx !== Math.min(i, baseImages.length - 1))]
  }))
}

export function enrichProductDetails(product) {
  if (!product) return product
  return {
    ...product,
    sizes: product.sizes?.length ? product.sizes : defaultSizes(product.category),
    fabric: product.fabric || defaultFabric(product.category, product.specs),
    measurements: product.measurements || defaultMeasurements(product.category),
    colorVariants: normalizeColorVariants(product)
  }
}

/** Admin form: which controls to show for a category. */
export function getCategoryFormConfig(category) {
  const measureKeys = Object.keys(MEASURE_PRESETS[category] || { dimensions: '' })
  const showFabric = !['fragrance', 'beauty', 'supplements', 'tech', 'art'].includes(category)
  const showColors = !['fragrance', 'supplements'].includes(category)
  return {
    sizes: defaultSizes(category),
    fabricHint: FABRIC_HINTS[category] || 'Premium materials',
    measureKeys,
    showFabric,
    showColors,
    showSizeDetails: SIZED_CATEGORIES.includes(category),
    sizeDetailsType: category === 'shoes' ? 'shoes' : 'apparel',
    sizesLabel: ['fragrance', 'beauty', 'supplements'].includes(category) ? 'volumes' : 'sizes',
    attributes: ATTRIBUTE_PRESETS[category] || [],
    showVolume: ['fragrance', 'beauty', 'supplements'].includes(category)
  }
}

/** Translate known English preset phrases (sizes, fabric, measurements). */
export function localizePresetText(value, t) {
  if (!value || typeof t !== 'function') return value
  return t(`productDetails.phrases.${value}`, { defaultValue: value })
}

export function localizedFabric(category, t, specs) {
  const key = `productDetails.fabric.${category}`
  const translated = typeof t === 'function' ? t(key, { defaultValue: '' }) : ''
  return translated || defaultFabric(category, specs)
}

export function localizedMeasurements(category, t) {
  const base = defaultMeasurements(category)
  const out = {}
  for (const [k, v] of Object.entries(base)) {
    out[k] = localizePresetText(v, t)
  }
  return out
}

export function localizedSizes(category, t) {
  return defaultSizes(category).map((s) => localizePresetText(s, t))
}

/** Measurement overrides applied when a type-attribute option is picked. */
export function autoMeasurements(category, attrKey, option) {
  return AUTO_MEASUREMENTS[category]?.[attrKey]?.[option] || null
}

/** Countries for origin / designed-in fields — luxury & manufacturing hubs first. */
export const ORIGIN_COUNTRIES = [
  'IT', 'FR', 'CH', 'ES', 'PT', 'GB', 'DE', 'US', 'JP', 'KR', 'CN', 'TR', 'IN', 'VN', 'TH',
  'BD', 'PK', 'EG', 'MA', 'TN', 'SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'JO', 'LB', 'IQ', 'DZ',
  'NL', 'BE', 'AT', 'SE', 'DK', 'NO', 'FI', 'IE', 'PL', 'CZ', 'GR', 'RO', 'HU', 'UA', 'RU',
  'CA', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE', 'UY', 'AU', 'NZ', 'ZA', 'IL', 'PS', 'LK', 'NP',
  'MM', 'KH', 'HK', 'TW', 'SG', 'PH', 'ID', 'MY', 'IR', 'AF', 'UZ', 'KZ', 'GE', 'AM', 'AZ',
  'NG', 'KE', 'ET', 'GH', 'SN', 'SD', 'SY', 'LY', 'YE', 'IS', 'MT', 'CY', 'LU', 'MC', 'OTHER'
]
