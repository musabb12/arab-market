import { defaultFabric, defaultMeasurements, defaultSizes, normalizeColorVariants } from '../utils/productDetails.js'

const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`

export const sellers = [
  { id: 's1', name: 'Maison Ciar Riyadh', country: 'Saudi Arabia', followers: 184000, rating: 4.9, since: '2019', response: 'within 1 hour', image: u('photo-1441986300917-64674bd600d8') },
  { id: 's2', name: 'Ciar Haute Horlogerie Geneva', country: 'Switzerland', followers: 96000, rating: 5, since: '2020', response: 'within 2 hours', image: u('photo-1587836374828-4dbafa94cf0e') },
  { id: 's3', name: 'Atelier Ciar Milano', country: 'Italy', followers: 142000, rating: 4.9, since: '2018', response: 'within 1 hour', image: u('photo-1441984904996-e0b6ba687e04') },
  { id: 's4', name: 'Ciar Maison & Art Paris', country: 'France', followers: 78000, rating: 4.9, since: '2021', response: 'within 3 hours', image: u('photo-1600210492486-724fe5c67fb0') }
]

let seq = 1
const p = (data) => {
  const base = {
    id: `p${seq++}`,
    sellerId: data.sellerId || 's1',
    images: data.images || [data.image],
    colors: data.colors || [],
    ...data
  }
  return {
    ...base,
    sizes: base.sizes || defaultSizes(base.category),
    fabric: base.fabric || defaultFabric(base.category, base.specs),
    measurements: base.measurements || defaultMeasurements(base.category),
    colorVariants: normalizeColorVariants(base)
  }
}

export const products = [
  // Women
  p({ name: 'Valentino Haute Couture Silk Gown', brand: 'valentino', category: 'women', price: 18500, rating: 5, reviews: 42, image: u('photo-1595777457583-95e059d581b8'), images: [u('photo-1595777457583-95e059d581b8'), u('photo-1566174053879-31528523f8ae')], badges: ['featured', 'luxury'], stock: 3, colors: ['#b91c1c'], description: 'A sweeping silk faille gown in the house’s signature red, hand-finished in the Valentino couture ateliers in Rome.', specs: ['100% silk faille', 'Hand-finished in Rome', 'Made to measure', 'Couture certificate'] }),
  p({ name: 'Elie Saab Embellished Evening Gown', brand: 'elie-saab', category: 'women', price: 14900, rating: 4.9, reviews: 37, image: u('photo-1566174053879-31528523f8ae'), badges: ['newArrival', 'featured'], stock: 4, colors: ['#581c87'], description: 'Off-shoulder couture gown with hand-embroidered crystals and a fluid silk train.', specs: ['Silk crepe', 'Hand embroidery', 'Couture fitting', 'Made in Beirut'] }),
  p({ name: 'Zuhair Murad Tulle Princess Gown', brand: 'zuhair-murad', category: 'women', price: 12800, originalPrice: 14500, rating: 4.9, reviews: 29, image: u('photo-1539008835657-9e8e9680c956'), badges: ['flashSale'], flashPercent: 12, stock: 3, colors: ['#93c5fd'], description: 'Layers of airy tulle and lace appliqués for a red-carpet silhouette.', specs: ['Silk tulle', 'Lace appliqué', 'Corset bodice', 'Made in Lebanon'] }),
  p({
    name: 'Chanel Bouclé Tweed Jacket',
    brand: 'chanel',
    category: 'women',
    price: 9200,
    rating: 4.9,
    reviews: 118,
    image: u('photo-1581044777550-4cfa60707c03'),
    images: [u('photo-1581044777550-4cfa60707c03'), u('photo-1485968579580-b6d095142e6e')],
    badges: ['bestSeller'],
    stock: 6,
    colors: ['#fbcfe8', '#111827'],
    fabric: 'Wool-silk bouclé tweed',
    sizes: ['34', '36', '38', '40', '42'],
    measurements: { length: '58 cm', bust: 'Fitted', sleeve: '60 cm', shoulder: '36–40 cm' },
    colorVariants: [
      { id: 'rose', name: 'Rose Clair', hex: '#fbcfe8', images: [u('photo-1581044777550-4cfa60707c03'), u('photo-1515372039744-b8f02a3ae446')] },
      { id: 'noir', name: 'Noir', hex: '#111827', images: [u('photo-1485968579580-b6d095142e6e'), u('photo-1539533018447-63fcce2678e3')] }
    ],
    description: 'The iconic Chanel jacket in hand-woven bouclé tweed with chain-weighted hem and jewel buttons.',
    specs: ['Wool-silk bouclé', 'Chain-weighted hem', 'CC jewel buttons', 'Made in France']
  }),
  p({ name: 'Dior Bar Silk Dress', brand: 'dior', category: 'women', price: 6400, rating: 4.8, reviews: 64, image: u('photo-1515372039744-b8f02a3ae446'), badges: ['newArrival'], stock: 8, colors: ['#f8fafc'], fabric: '100% silk', sizes: ['34', '36', '38', '40'], measurements: { length: '110 cm', bust: 'Fitted', waist: 'Cinched', hips: 'Full skirt' }, description: 'A tribute to the New Look: cinched waist, full skirt and pure silk.', specs: ['100% silk', 'Cinched waist', 'Pleated skirt', 'Made in Italy'] }),
  p({
    name: 'Dior Oblique Cashmere Coat',
    brand: 'dior',
    category: 'women',
    price: 7900,
    rating: 4.8,
    reviews: 51,
    image: u('photo-1485968579580-b6d095142e6e'),
    images: [u('photo-1485968579580-b6d095142e6e'), u('photo-1539533018447-63fcce2678e3'), u('photo-1544966503-7cc5ac882d5f')],
    badges: ['bestSeller'],
    stock: 7,
    colors: ['#e7e5e4', '#111827', '#1e3a8a'],
    fabric: 'Double-faced cashmere',
    sizes: ['34', '36', '38', '40', '42', '44'],
    measurements: { length: '112 cm', bust: 'Loose fit', sleeve: '62 cm', shoulder: '38–42 cm' },
    colorVariants: [
      { id: 'beige', name: 'Beige Cachemire', hex: '#e7e5e4', images: [u('photo-1485968579580-b6d095142e6e'), u('photo-1544966503-7cc5ac882d5f')] },
      { id: 'noir', name: 'Noir', hex: '#111827', images: [u('photo-1539533018447-63fcce2678e3'), u('photo-1485968579580-b6d095142e6e')] },
      { id: 'navy', name: 'Marine', hex: '#1e3a8a', images: [u('photo-1544966503-7cc5ac882d5f'), u('photo-1485968579580-b6d095142e6e')] }
    ],
    description: 'Double-faced cashmere coat with a tailored silhouette and Oblique lining.',
    specs: ['Double-faced cashmere', 'Oblique jacquard lining', 'Horn buttons', 'Made in Italy']
  }),

  // Men
  p({
    name: 'Brioni Brunico Wool & Silk Suit',
    brand: 'brioni',
    category: 'men',
    price: 7800,
    rating: 4.9,
    reviews: 88,
    image: u('photo-1594938298603-c8148c4dae35'),
    images: [u('photo-1594938298603-c8148c4dae35'), u('photo-1617127365659-c47fa864d8bc')],
    badges: ['featured', 'bestSeller'],
    stock: 6,
    colors: ['#1e3a8a', '#111827'],
    fabric: 'Wool & silk',
    sizes: ['46', '48', '50', '52', '54'],
    measurements: { length: 'Jacket 74 cm', chest: 'Made to measure', waist: 'Trousers adjustable', sleeve: '64 cm' },
    colorVariants: [
      { id: 'navy', name: 'Navy', hex: '#1e3a8a', images: [u('photo-1594938298603-c8148c4dae35'), u('photo-1617137968427-85924c800a22')] },
      { id: 'noir', name: 'Noir', hex: '#111827', images: [u('photo-1617127365659-c47fa864d8bc'), u('photo-1507679799987-c73779587ccf')] }
    ],
    sellerId: 's3',
    description: 'Hand-tailored in Penne with more than 220 production steps and a fully canvassed construction.',
    specs: ['Wool & silk', 'Full canvas', '220+ hand steps', 'Made in Italy']
  }),
  p({ name: 'Kiton K-50 Cashmere Suit', brand: 'kiton', category: 'men', price: 14500, rating: 5, reviews: 21, image: u('photo-1617137968427-85924c800a22'), badges: ['rare', 'luxury'], stock: 2, sellerId: 's3', description: 'One of the rarest suits in the world: 50 hours of Neapolitan handwork in 15-micron cashmere.', specs: ['15-micron cashmere', '50 hours of handwork', 'Limited to 500 a year', 'Made in Naples'] }),
  p({ name: 'Tom Ford O’Connor Velvet Tuxedo', brand: 'tom-ford', category: 'men', price: 5990, originalPrice: 6900, rating: 4.8, reviews: 46, image: u('photo-1507679799987-c73779587ccf'), badges: ['flashSale'], flashPercent: 13, stock: 5, sellerId: 's3', videos: ['https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'], description: 'Peak-lapel tuxedo in midnight velvet with satin trims for black-tie evenings.', specs: ['Silk velvet', 'Satin peak lapel', 'Half canvas', 'Made in Italy'] }),
  p({ name: 'Loro Piana Vicuña Overcoat', brand: 'loro-piana', category: 'men', price: 22500, rating: 5, reviews: 14, image: u('photo-1539533018447-63fcce2678e3'), badges: ['rare'], stock: 2, sellerId: 's3', description: 'Crafted from vicuña, the rarest natural fiber on earth, for unmatched lightness and warmth.', specs: ['100% vicuña', 'Hand-finished', 'Horn buttons', 'Made in Italy'] }),
  p({ name: 'Stefano Ricci Silk Shirt', brand: 'stefano-ricci', category: 'men', price: 1650, rating: 4.8, reviews: 33, image: u('photo-1596755094514-f87e34085b2c'), badges: ['newArrival'], stock: 12, sellerId: 's3', description: 'Pure silk shirt woven in the house’s own Como mill with mother-of-pearl buttons.', specs: ['Como silk', 'Mother-of-pearl buttons', 'Hand-sewn collar', 'Made in Florence'] }),
  p({ name: 'Tom Ford Shelton Black Suit', brand: 'tom-ford', category: 'men', price: 5400, rating: 4.8, reviews: 57, image: u('photo-1617127365659-c47fa864d8bc'), badges: ['bestSeller'], stock: 7, sellerId: 's3', description: 'Sharp Shelton silhouette in super-fine wool with structured shoulders.', specs: ['Super 150s wool', 'Structured shoulder', 'Half canvas', 'Made in Italy'] }),
  p({ name: 'Loro Piana Cashmere Blazer', brand: 'loro-piana', category: 'men', price: 5200, rating: 4.9, reviews: 39, image: u('photo-1592878904946-b3cd8ae243d0'), badges: ['newArrival'], stock: 9, sellerId: 's3', description: 'Unstructured navy blazer in Loro Piana baby cashmere, light as air.', specs: ['Baby cashmere', 'Unstructured', 'Patch pockets', 'Made in Italy'] }),

  // Bags
  p({ name: 'Hermès Birkin 30 Togo Leather', brand: 'hermes', category: 'bags', price: 38500, rating: 5, reviews: 26, image: u('photo-1590874103328-eac38a683ce7'), badges: ['rare', 'featured'], stock: 1, colors: ['#c2410c'], sellerId: 's3', description: 'The most coveted handbag in the world, hand-stitched by a single artisan in France.', specs: ['Togo calfskin', 'Palladium hardware', 'Saddle stitching', 'Full set with receipt'] }),
  p({ name: 'Hermès Kelly 28 Sellier', brand: 'hermes', category: 'bags', price: 32000, rating: 5, reviews: 19, image: u('photo-1591561954557-26941169b49e'), badges: ['rare', 'luxury'], stock: 1, sellerId: 's3', description: 'Structured Sellier Kelly with sharp lines, an icon since Grace Kelly.', specs: ['Epsom leather', 'Gold hardware', 'Sellier construction', 'Hermès box & dustbag'] }),
  p({ name: 'Hermès Constance 24', brand: 'hermes', category: 'bags', price: 26800, rating: 5, reviews: 15, image: u('photo-1612902456551-333ac5afa26e'), badges: ['rare'], stock: 1, sellerId: 's3', description: 'The Constance with its signature H clasp, as rare as it is elegant.', specs: ['Epsom calfskin', 'H clasp', 'Adjustable strap', 'Made in France'] }),
  p({ name: 'Hermès Licol Alligator Bucket Bag', brand: 'hermes', category: 'bags', price: 45000, rating: 5, reviews: 8, image: u('photo-1575032617751-6ddec2089882'), badges: ['rare', 'luxury'], stock: 1, sellerId: 's3', description: 'Exotic shiny alligator in deep burgundy, an exceptional collector’s piece.', specs: ['Shiny alligator', 'CITES certified', 'Gold hardware', 'Made in France'] }),
  p({ name: 'Louis Vuitton Capucines MM', brand: 'louis-vuitton', category: 'bags', price: 7400, rating: 4.9, reviews: 96, image: u('photo-1611923134239-b9be5816e23c'), badges: ['bestSeller'], stock: 5, sellerId: 's3', description: 'Taurillon leather with the LV Initials, named after the house’s first store.', specs: ['Taurillon leather', 'LV Initials', 'Removable strap', 'Made in France'] }),
  p({ name: 'Gucci GG Marmont Matelassé Bag', brand: 'gucci', category: 'bags', price: 2980, originalPrice: 3400, rating: 4.8, reviews: 210, image: u('photo-1548036328-c9fa89d128fa'), badges: ['flashSale', 'bestSeller'], flashPercent: 12, stock: 10, sellerId: 's3', description: 'Chevron matelassé leather with the Double G hardware.', specs: ['Matelassé leather', 'Double G hardware', 'Chain strap', 'Made in Italy'] }),
  p({ name: 'Goyard Saint Louis GM Tote', brand: 'goyard', category: 'bags', price: 2450, rating: 4.9, reviews: 54, image: u('photo-1614179689702-355944cd0918'), images: [u('photo-1614179689702-355944cd0918')], badges: ['rare'], stock: 4, sellerId: 's3', description: 'Hand-painted Goyardine canvas tote, available only through Goyard boutiques.', specs: ['Goyardine canvas', 'Hand-painted', 'Reversible', 'Made in France'] }),
  p({ name: 'Moynat Réjane BB', brand: 'moynat', category: 'bags', price: 7900, rating: 5, reviews: 12, image: u('photo-1584917865442-de89df76afd3'), badges: ['rare', 'newArrival'], stock: 2, sellerId: 's3', description: 'The quiet connoisseur’s top-handle bag from one of Paris’s oldest trunk-makers.', specs: ['Taurillon Gex leather', 'Palladium clasp', 'Top handle', 'Made in France'] }),
  p({ name: 'Delvaux Brillant MM', brand: 'delvaux', category: 'bags', price: 6800, rating: 4.9, reviews: 17, image: u('photo-1594223274512-ad4803739b7c'), badges: ['rare'], stock: 2, sellerId: 's3', description: 'The Brillant, created in 1958 by the oldest fine leather house in the world.', specs: ['Box calf', 'D buckle', 'Hand-assembled', 'Made in Belgium'] }),
  p({ name: 'Bottega Veneta The Pouch', brand: 'bottega-veneta', category: 'bags', price: 3200, rating: 4.8, reviews: 73, image: u('photo-1566150905458-1bf1fc113f0d'), badges: ['newArrival'], stock: 8, sellerId: 's3', description: 'Soft gathered leather clutch, a modern icon without logos.', specs: ['Butter-soft calfskin', 'Magnetic frame', 'Logo-free', 'Made in Italy'] }),
  p({ name: 'Valentino Rockstud Shoulder Bag', brand: 'valentino', category: 'bags', price: 3450, originalPrice: 3900, rating: 4.8, reviews: 61, image: u('photo-1559563458-527698bf5295'), badges: ['flashSale'], flashPercent: 12, stock: 6, sellerId: 's3', description: 'Grained calfskin with signature platinum-finish Rockstuds.', specs: ['Grained calfskin', 'Rockstud details', 'Chain strap', 'Made in Italy'] }),

  // Watches
  p({ name: 'Patek Philippe Calatrava 6119R', brand: 'patek-philippe', category: 'watches', price: 38500, rating: 5, reviews: 23, image: u('photo-1524592094714-0f0654e20314'), badges: ['rare', 'featured'], stock: 1, sellerId: 's2', description: 'The purest expression of the round dress watch: rose gold, clous de Paris bezel and a hand-wound movement.', specs: ['Calibre 30-255 PS', '18k rose gold 39mm', 'Hand-wound', 'Full set & papers'] }),
  p({ name: 'Hublot Big Bang Unico Titanium', brand: 'hublot', category: 'watches', price: 24800, rating: 4.9, reviews: 31, image: u('photo-1609587312208-cea54be969e7'), badges: ['bestSeller'], stock: 2, sellerId: 's2', description: 'The art of fusion: a skeletonised flyback chronograph in a sculpted titanium case.', specs: ['Calibre HUB1280 Unico', 'Titanium 44mm', 'Flyback chronograph', '72h power reserve'] }),
  p({ name: 'IWC Portugieser Tourbillon Day & Date', brand: 'iwc', category: 'watches', price: 61000, rating: 5, reviews: 9, image: u('photo-1524805444758-089113d48a6d'), badges: ['rare', 'luxury'], stock: 1, sellerId: 's2', description: 'Schaffhausen haute horlogerie with a visible flying tourbillon, day and date indications.', specs: ['Manufacture calibre', 'Steel case 42mm', 'Flying tourbillon', 'Limited edition'] }),
  p({ name: 'Rolex Submariner Date 126610LN', brand: 'rolex', category: 'watches', price: 16500, rating: 5, reviews: 48, image: u('photo-1594534475808-b18fc33b045e'), badges: ['bestSeller', 'featured'], stock: 2, sellerId: 's2', description: 'The reference diver’s watch with black Cerachrom bezel, the ultimate waitlist icon.', specs: ['Calibre 3235', 'Oystersteel 41mm', 'Cerachrom bezel', 'Box & papers'] }),
  p({ name: 'Rolex Datejust 41 Everose Rolesor', brand: 'rolex', category: 'watches', price: 19800, rating: 5, reviews: 27, image: u('photo-1600003014755-ba31aa59c4b6'), badges: ['newArrival'], stock: 2, sellerId: 's2', description: 'Everose gold and Oystersteel with a diamond-set dial and fluted bezel.', specs: ['Calibre 3235', 'Everose Rolesor 41mm', 'Jubilee bracelet', 'Box & papers'] }),
  p({ name: 'Rolex Air-King Oyster Perpetual Precision', brand: 'rolex', category: 'watches', price: 9800, rating: 4.9, reviews: 16, image: u('photo-1547996160-81dfa63595aa'), badges: ['rare'], stock: 1, sellerId: 's2', description: 'A collector’s vintage Air-King with engine-turned bezel, fully serviced and certified.', specs: ['Automatic calibre', 'Steel 34mm', 'Engine-turned bezel', 'Certified pre-owned'] }),
  p({ name: 'Omega Seamaster Planet Ocean 600M Chronograph', brand: 'omega', category: 'watches', price: 11200, rating: 4.9, reviews: 34, image: u('photo-1523170335258-f5ed11844a49'), badges: ['luxury'], stock: 3, sellerId: 's2', description: 'Deep-blue dial, ceramic bezel and Co-Axial chronograph movement, water resistant to 600m.', specs: ['Co-Axial Master Chronometer', 'Steel 45.5mm', 'Ceramic bezel', '600m water resistance'] }),
  p({ name: 'Omega Seamaster Planet Ocean Ultra Deep', brand: 'omega', category: 'watches', price: 13400, originalPrice: 14900, rating: 4.9, reviews: 22, image: u('photo-1548171915-e79a380a2a4b'), badges: ['flashSale'], flashPercent: 10, stock: 2, sellerId: 's2', description: 'The titanium diver with orange accents, engineered for the deepest oceans.', specs: ['Co-Axial Master Chronometer', 'Grade 5 titanium 45.5mm', 'Orange indices', '6000m water resistance'] }),

  // Jewelry
  p({ name: 'Cartier Love Bracelet 18K Gold', brand: 'cartier', category: 'jewelry', price: 7350, rating: 5, reviews: 142, image: u('photo-1602173574767-37ac01994b2a'), badges: ['bestSeller'], stock: 6, sellerId: 's2', description: 'The 1969 icon, secured with its own screwdriver as a symbol of eternal love.', specs: ['18k yellow gold', 'Screw motif', 'Screwdriver included', 'Cartier certificate'] }),
  p({ name: 'Van Cleef & Arpels Vintage Alhambra Pendant', brand: 'van-cleef', category: 'jewelry', price: 5900, rating: 5, reviews: 98, image: u('photo-1599643478518-a784e5dc4c8f'), badges: ['bestSeller', 'featured'], stock: 5, sellerId: 's2', description: 'The four-leaf clover of luck in 18k gold, a Van Cleef & Arpels signature since 1968.', specs: ['18k yellow gold', 'Mother-of-pearl', 'Adjustable chain', 'VCA certificate'] }),
  p({ name: 'Bulgari Serpenti Diamond Bracelet', brand: 'bulgari', category: 'jewelry', price: 48000, rating: 5, reviews: 18, image: u('photo-1573408301185-9146fe634ad0'), badges: ['luxury'], stock: 2, sellerId: 's2', description: 'The seductive Serpenti coiled in white gold and pavé diamonds.', specs: ['18k white gold', 'Pavé diamonds 6.2ct', 'Flexible coil', 'Made in Rome'] }),
  p({ name: 'Graff Classic Diamond Solitaire 3ct', brand: 'graff', category: 'jewelry', price: 165000, rating: 5, reviews: 7, image: u('photo-1605100804763-247f67b3557e'), badges: ['rare', 'featured'], stock: 1, sellerId: 's2', description: 'A D-colour, flawless round brilliant hand-selected by Graff’s master cutters.', specs: ['3.02ct round brilliant', 'D colour, IF clarity', 'Platinum setting', 'GIA certificate'] }),
  p({ name: 'Harry Winston Sapphire Drop Earrings', brand: 'harry-winston', category: 'jewelry', price: 38000, rating: 5, reviews: 11, image: u('photo-1630019852942-f89202989a59'), badges: ['newArrival'], stock: 2, sellerId: 's2', description: 'Ceylon sapphires framed by brilliant diamonds, by the King of Diamonds.', specs: ['Ceylon sapphires 4.8ct', 'Diamonds 1.6ct', 'Platinum', 'Harry Winston certificate'] }),
  p({ name: 'Graff Colombian Emerald Pendant', brand: 'graff', category: 'jewelry', price: 72000, rating: 5, reviews: 5, image: u('photo-1599643477877-530eb83abc8e'), badges: ['rare'], stock: 1, sellerId: 's2', description: 'A vivid Colombian emerald surrounded by a halo of white diamonds.', specs: ['Colombian emerald 5.1ct', 'Diamond halo', '18k white gold', 'Gübelin report'] }),
  p({ name: 'Mikimoto Akoya Pearl Strand', brand: 'mikimoto', category: 'jewelry', price: 9800, originalPrice: 11200, rating: 4.9, reviews: 36, image: u('photo-1515562141207-7a88fb7ce338'), badges: ['flashSale'], flashPercent: 12, stock: 4, sellerId: 's2', description: 'A-grade Akoya pearls with exceptional lustre from the inventor of the cultured pearl.', specs: ['Akoya pearls 8mm', 'A+ grade', '18k gold clasp', 'Mikimoto certificate'] }),
  p({ name: 'Cartier Diamond Heart Necklace', brand: 'cartier', category: 'jewelry', price: 12400, rating: 4.9, reviews: 44, image: u('photo-1588444837495-c6cfeb53f32d'), badges: ['newArrival'], stock: 3, sellerId: 's2', description: 'A delicate open heart traced in brilliant-cut diamonds.', specs: ['18k white gold', 'Diamonds 1.1ct', 'Adjustable chain', 'Cartier certificate'] }),
  p({ name: 'Fabergé Rococo Gold Rings Set', brand: 'faberge', category: 'jewelry', price: 18500, rating: 5, reviews: 9, image: u('photo-1617038260897-41a1f14a8ca0'), badges: ['rare'], stock: 2, sellerId: 's2', description: 'Imperial-inspired stacking rings with guilloché enamel and diamonds.', specs: ['18k gold', 'Guilloché enamel', 'Diamonds 0.8ct', 'Fabergé certificate'] }),

  // Shoes
  p({ name: 'Christian Louboutin So Kate 120 Patent', brand: 'louboutin', category: 'shoes', price: 795, rating: 4.8, reviews: 312, image: u('photo-1596703263926-eb0762ee17e4'), badges: ['bestSeller'], stock: 14, colors: ['#111827'], sellerId: 's3', description: 'The ultimate stiletto with a 120mm heel and the legendary red sole.', specs: ['Patent calfskin', '120mm heel', 'Red lacquered sole', 'Made in Italy'] }),
  p({ name: 'Manolo Blahnik Hangisi Satin Pumps', brand: 'manolo-blahnik', category: 'shoes', price: 1195, rating: 4.9, reviews: 187, image: u('photo-1515347619252-60a4bf4fff4f'), badges: ['featured', 'bestSeller'], stock: 10, colors: ['#1e3a8a'], sellerId: 's3', description: 'The iconic satin pump with a crystal buckle, a red-carpet favourite.', specs: ['Silk satin', 'Crystal buckle', '105mm heel', 'Made in Italy'] }),
  p({ name: 'John Lobb William II Double Monk', brand: 'john-lobb', category: 'shoes', price: 1890, rating: 5, reviews: 41, image: u('photo-1533867617858-e7b97e060509'), badges: ['rare'], stock: 4, sellerId: 's3', description: 'Hand-welted double monk strap, the house’s most celebrated design.', specs: ['Museum calf', 'Goodyear welted', 'Double monk strap', 'Made in Northampton'] }),
  p({ name: 'Berluti Andy Démesure Loafer', brand: 'berluti', category: 'shoes', price: 2100, rating: 4.9, reviews: 23, image: u('photo-1560343090-f0409e92791a'), badges: ['newArrival'], stock: 5, sellerId: 's3', description: 'Whole-cut loafer hand-patinated in Berluti’s exclusive Venezia leather.', specs: ['Venezia leather', 'Hand patina', 'Blake construction', 'Made in Italy'] }),
  p({ name: 'Christian Louboutin Kate Satin Pump', brand: 'louboutin', category: 'shoes', price: 845, originalPrice: 950, rating: 4.8, reviews: 96, image: u('photo-1543163521-1bf539c55dd2'), badges: ['flashSale'], flashPercent: 11, stock: 9, sellerId: 's3', description: 'Pointed satin pump with a sculpted heel and red sole.', specs: ['Satin', '100mm heel', 'Red sole', 'Made in Italy'] }),

  // Fragrance
  p({ name: 'Clive Christian No.1 Pure Perfume', brand: 'clive-christian', category: 'fragrance', price: 2250, rating: 5, reviews: 34, image: u('photo-1592945403244-b3fbafd7f539'), badges: ['rare', 'luxury'], stock: 6, description: 'One of the world’s most precious perfumes, with rare Tahitian vanilla and sandalwood.', specs: ['Pure perfume 50ml', 'Tahitian vanilla', 'Indian sandalwood', 'Crown-topped flacon'] }),
  p({ name: 'Roja Haute Luxe Parfum', brand: 'roja', category: 'fragrance', price: 1500, rating: 5, reviews: 28, image: u('photo-1622618991746-fe6004db3a47'), badges: ['rare'], stock: 8, description: 'An opulent haute parfumerie composition by master perfumer Roja Dove.', specs: ['Parfum 100ml', 'Rose de Mai', 'Ambergris', 'Hand-cut crystal'] }),
  p({ name: 'Amouage Interlude Man Extrait', brand: 'amouage', category: 'fragrance', price: 420, rating: 4.9, reviews: 156, image: u('photo-1547887538-e3a2f32cb1cc'), badges: ['bestSeller'], stock: 20, description: 'Smoky frankincense, oud and amber from the royal perfume house of Oman.', specs: ['Extrait 100ml', 'Omani frankincense', 'Oud', 'Made in Oman'] }),
  p({ name: 'Maison Francis Kurkdjian Baccarat Rouge 540 Extrait', brand: 'mfk', category: 'fragrance', price: 475, rating: 4.9, reviews: 284, image: u('photo-1608528577891-eb055944f2e7'), badges: ['bestSeller', 'featured'], stock: 18, description: 'Saffron, ambergris and cedar in the cult extrait de parfum.', specs: ['Extrait 70ml', 'Saffron', 'Ambergris', 'Made in France'] }),
  p({ name: 'Creed Aventus Absolu', brand: 'creed', category: 'fragrance', price: 625, rating: 4.8, reviews: 97, image: u('photo-1588405748880-12d1d2a59f75'), badges: ['newArrival'], stock: 12, description: 'A richer, deeper Aventus with smoked birch and pineapple.', specs: ['Eau de parfum 100ml', 'Pineapple', 'Birch', 'Hand-filled'] }),
  p({ name: 'Chanel N°5 Parfum Grand Extrait', brand: 'chanel', category: 'fragrance', price: 5800, rating: 5, reviews: 19, image: u('photo-1541643600914-78b084683601'), badges: ['luxury', 'featured'], stock: 3, description: 'The legendary N°5 in its most precious form, in a hand-sealed Baccarat crystal flacon.', specs: ['Grand Extrait 900ml', 'Grasse jasmine', 'Hand-sealed baudruchage', 'Numbered flacon'] }),
  p({ name: 'Chanel Coco Parfum', brand: 'chanel', category: 'fragrance', price: 380, originalPrice: 420, rating: 4.8, reviews: 203, image: u('photo-1585386959984-a4155224a1ad'), badges: ['flashSale'], flashPercent: 10, stock: 22, description: 'An oriental-spicy classic of amber, rose and patchouli.', specs: ['Parfum 30ml', 'Amber', 'Rose', 'Made in France'] }),

  // Beauty
  p({ name: 'La Mer Crème de la Mer 500ml', brand: 'la-mer', category: 'beauty', price: 2400, rating: 4.9, reviews: 76, image: u('photo-1571781926291-c477ebfd024b'), badges: ['luxury', 'featured'], stock: 5, description: 'The legendary moisturizer powered by the Miracle Broth, in its rare collector’s size.', specs: ['500ml', 'Miracle Broth', 'Hand-filled', 'Collector jar'] }),
  p({ name: 'La Prairie Skin Caviar Luxe Cream', brand: 'la-prairie', category: 'beauty', price: 1180, rating: 4.9, reviews: 118, image: u('photo-1620916566398-39f1143ab7be'), badges: ['bestSeller'], stock: 12, description: 'Caviar premier and exclusive cellular complex for firmer, lifted skin.', specs: ['100ml', 'Caviar extract', 'Cellular complex', 'Made in Switzerland'] }),
  p({ name: 'Clé de Peau Beauté La Crème', brand: 'cle-de-peau', category: 'beauty', price: 1550, rating: 5, reviews: 41, image: u('photo-1617897903246-719242758050'), badges: ['rare', 'newArrival'], stock: 6, description: 'The ultimate cream from Tokyo with 24-hour radiance technology.', specs: ['50ml', 'Skin Empowering Tech', 'Gold-coloured jar', 'Made in Japan'] }),
  p({ name: 'Sisley Sisleÿa L’Intégral Anti-Age', brand: 'sisley', category: 'beauty', price: 655, originalPrice: 740, rating: 4.8, reviews: 89, image: u('photo-1608571423902-eed4a5ad8108'), badges: ['flashSale'], flashPercent: 11, stock: 15, description: 'Comprehensive anti-ageing care with precious plant extracts.', specs: ['50ml', 'Phyto-actives', 'Anti-ageing', 'Made in France'] }),
  p({ name: 'La Prairie Pure Gold Radiance Nocturnal Balm', brand: 'la-prairie', category: 'beauty', price: 990, rating: 4.9, reviews: 37, image: u('photo-1612817288484-6f916006741a'), badges: ['luxury'], stock: 8, description: 'A night balm infused with pure gold for a luminous morning glow.', specs: ['60ml', 'Pure gold', 'Overnight renewal', 'Made in Switzerland'] }),

  // Accessories
  p({ name: 'Montblanc Meisterstück 149 Solitaire', brand: 'montblanc', category: 'accessories', price: 4500, rating: 4.9, reviews: 64, image: u('photo-1455390582262-044cdead277a'), badges: ['bestSeller', 'featured'], stock: 6, sellerId: 's3', description: 'The flagship fountain pen with a hand-crafted 18k gold nib.', specs: ['18k gold nib', 'Precious resin', 'Piston filler', 'Made in Hamburg'] }),
  p({ name: 'S.T. Dupont Line D Fountain Pen', brand: 'st-dupont', category: 'accessories', price: 1450, rating: 4.9, reviews: 22, image: u('photo-1585336261022-680e295ce3fe'), badges: ['rare'], stock: 5, sellerId: 's3', description: 'Natural Chinese lacquer applied by hand in the Faverges workshops.', specs: ['Chinese lacquer', '14k gold nib', 'Palladium finish', 'Made in France'] }),
  p({ name: 'Cartier Santos Sunglasses', brand: 'cartier', category: 'accessories', price: 1350, rating: 4.8, reviews: 49, image: u('photo-1572635196237-14b3f281503f'), badges: ['newArrival'], stock: 9, sellerId: 's3', description: 'Golden-finish aviators inspired by the Santos de Cartier watch.', specs: ['Golden finish', 'Polarised lenses', 'Screw details', 'Cartier case'] }),
  p({ name: 'Hermès H Buckle Leather Belt', brand: 'hermes', category: 'accessories', price: 1150, rating: 4.9, reviews: 83, image: u('photo-1624222247344-550fb60583dc'), badges: ['bestSeller'], stock: 10, sellerId: 's3', description: 'Reversible Togo leather belt with the iconic H buckle.', specs: ['Togo & Box calf', 'Reversible', 'Palladium H buckle', 'Made in France'] }),
  p({ name: 'Bottega Veneta Intrecciato Wallet', brand: 'bottega-veneta', category: 'accessories', price: 790, rating: 4.8, reviews: 58, image: u('photo-1627123424574-724758594e93'), badges: [], stock: 14, sellerId: 's3', description: 'Hand-woven intrecciato leather bi-fold wallet.', specs: ['Lambskin', 'Intrecciato weave', '8 card slots', 'Made in Italy'] }),
  p({ name: 'Tom Ford Aviator Sunglasses', brand: 'tom-ford', category: 'accessories', price: 620, originalPrice: 690, rating: 4.7, reviews: 71, image: u('photo-1511499767150-a48a237f0083'), badges: ['flashSale'], flashPercent: 10, stock: 12, sellerId: 's3', description: 'Lightweight metal aviators with the signature T temples.', specs: ['Metal frame', 'UV400 lenses', 'T temple detail', 'Made in Italy'] }),

  // Home
  p({ name: 'Fendi Casa Velvet Lounge Sofa', brand: 'fendi-casa', category: 'home', price: 28500, rating: 4.9, reviews: 14, image: u('photo-1555041469-a586c61ea9bc'), badges: ['featured', 'luxury'], stock: 2, colors: ['#065f46'], sellerId: 's4', description: 'Couture upholstery in emerald velvet with a sculpted brass base.', specs: ['Silk velvet', 'Brass details', 'Hand-upholstered', 'Made in Italy'] }),
  p({ name: 'Fendi Casa Signature Armchair', brand: 'fendi-casa', category: 'home', price: 14200, rating: 4.9, reviews: 11, image: u('photo-1586023492125-27b2c045efd7'), badges: ['newArrival'], stock: 3, sellerId: 's4', description: 'A statement armchair with hand-stitched leather and couture details.', specs: ['Nappa leather', 'Solid wood frame', 'Hand-stitched', 'Made in Italy'] }),
  p({ name: 'Baccarat Harcourt Crystal Candlestick Pair', brand: 'baccarat', category: 'home', price: 2400, rating: 5, reviews: 26, image: u('photo-1603006905003-be475563bc59'), badges: ['bestSeller'], stock: 6, sellerId: 's4', description: 'Royal crystal candlesticks from the 1841 Harcourt collection.', specs: ['Clear crystal', 'Hand-cut', 'Pair', 'Made in France'] }),
  p({ name: 'Lalique Champs-Élysées Pendant Light', brand: 'lalique', category: 'home', price: 6400, rating: 4.9, reviews: 8, image: u('photo-1513506003901-1e6a229e2d15'), badges: ['rare'], stock: 2, sellerId: 's4', description: 'Art Deco crystal pendant light, hand-crafted in Wingen-sur-Moder.', specs: ['Lalique crystal', 'Satin finish', 'Dimmable', 'Made in France'] }),
  p({ name: 'Fendi Casa Soho Sofa', brand: 'fendi-casa', category: 'home', price: 19800, originalPrice: 22500, rating: 4.8, reviews: 9, image: u('photo-1567016432779-094069958ea5'), badges: ['flashSale'], flashPercent: 12, stock: 2, sellerId: 's4', description: 'Deep-seated sofa in saffron bouclé, hand-made in Italy.', specs: ['Bouclé wool', 'Feather cushions', 'Hand-upholstered', 'Made in Italy'] }),

  // Tech
  p({ name: 'Vertu Metavertu Max', brand: 'vertu', category: 'tech', price: 14500, rating: 4.8, reviews: 16, image: u('photo-1511707171634-5f897ff02aa9'), badges: ['rare'], stock: 3, sellerId: 's2', description: 'Hand-assembled in England with sapphire crystal and calfskin, with 24/7 concierge.', specs: ['Sapphire crystal', 'Calfskin back', '1TB storage', 'Concierge service'] }),
  p({ name: 'Caviar iPhone 16 Pro Gold Edition', brand: 'caviar', category: 'tech', price: 9800, rating: 4.8, reviews: 21, image: u('photo-1592899677977-9c10ca588bbd'), badges: ['luxury', 'newArrival'], stock: 3, sellerId: 's2', description: 'Bespoke edition dressed in 18k gold and titanium, numbered and limited.', specs: ['18k gold elements', 'Titanium body', 'Numbered edition', 'Collector box'] }),
  p({ name: 'Bang & Olufsen Beolab 50 Pair', brand: 'bang-olufsen', category: 'tech', price: 45000, rating: 5, reviews: 12, image: u('photo-1545454675-3531b543be5d'), badges: ['featured'], stock: 2, sellerId: 's2', description: 'Reference loudspeakers with motorised acoustic lenses and 2,100W per speaker.', specs: ['2,100W per speaker', 'Acoustic lens', 'Beam width control', 'Made in Denmark'] }),
  p({ name: 'Bang & Olufsen Beoplay H95', brand: 'bang-olufsen', category: 'tech', price: 1250, rating: 4.8, reviews: 143, image: u('photo-1546435770-a3e426bf472b'), badges: ['bestSeller'], stock: 15, sellerId: 's2', description: 'Flagship headphones in aluminium and lambskin with adaptive ANC.', specs: ['Adaptive ANC', 'Lambskin cushions', '38h battery', 'Aluminium dials'] }),
  p({ name: 'Leica M11 Monochrom', brand: 'leica', category: 'tech', price: 9195, originalPrice: 9995, rating: 4.9, reviews: 34, image: u('photo-1516035069371-29a1b244cc32'), badges: ['flashSale'], flashPercent: 8, stock: 4, sellerId: 's2', description: 'The purist’s rangefinder with a 60MP black-and-white sensor.', specs: ['60MP monochrome', 'Rangefinder', 'Brass top plate', 'Made in Wetzlar'] }),
  p({ name: 'Devialet Gemini II Earbuds', brand: 'devialet', category: 'tech', price: 400, rating: 4.7, reviews: 88, image: u('photo-1606220588913-b3aacb4d2f46'), badges: ['newArrival'], stock: 25, sellerId: 's2', description: 'Parisian sound engineering in a compact true wireless design.', specs: ['Adaptive ANC', 'Spatial audio', '30h battery', 'Designed in Paris'] }),

  // Nutritional supplements (under elite sports lifestyle)
  p({ name: 'Thorne Whey Protein Isolate Vanilla', brand: 'thorne', category: 'supplements', price: 89, rating: 4.9, reviews: 214, image: u('photo-1593095948071-474c5cc2989d'), badges: ['bestSeller'], stock: 40, sellerId: 's4', description: 'NSF Certified for Sport whey isolate for clean recovery and lean muscle.', specs: ['21g protein', 'NSF Certified', 'Low lactose', 'Vanilla'] }),
  p({ name: 'Momentous Creatine Monohydrate', brand: 'momentous', category: 'supplements', price: 48, rating: 4.9, reviews: 186, image: u('photo-1579722820308-d74e571900a9'), badges: ['bestSeller', 'featured'], stock: 55, sellerId: 's4', description: 'Micronised creatine trusted by professional athletes for strength and power.', specs: ['5g serving', 'Creapure', 'Unflavoured', '90 servings'] }),
  p({ name: 'AG1 Daily Foundational Nutrition', brand: 'ag1', category: 'supplements', price: 99, rating: 4.8, reviews: 320, image: u('photo-1550572017-edd951aa8f72'), badges: ['newArrival', 'rare'], stock: 30, sellerId: 's4', description: 'Greens, probiotics and adaptogens in one daily scoop for whole-body nutrition.', specs: ['75 vitamins & minerals', 'Probiotics', 'Adaptogens', 'Travel packs available'] }),
  p({ name: 'Vital Proteins Collagen Peptides', brand: 'vital-proteins', category: 'supplements', price: 52, rating: 4.8, reviews: 410, image: u('photo-1620916567459-0f39f5a6e0a1'), badges: ['bestSeller'], stock: 48, sellerId: 's4', description: 'Grass-fed collagen peptides for joints, skin and recovery.', specs: ['20g collagen', 'Grass-fed', 'Unflavoured', 'Dissolves easily'] }),
  p({ name: 'Thorne Omega-3 with CoQ10', brand: 'thorne', category: 'supplements', price: 64, rating: 4.9, reviews: 97, image: u('photo-1584308666744-24d5c474f2ae'), badges: ['newArrival'], stock: 35, sellerId: 's4', description: 'Molecularly distilled fish oil with CoQ10 for heart and recovery support.', specs: ['EPA + DHA', 'CoQ10', 'Softgels', 'Third-party tested'] }),
  p({ name: 'Momentous Essential Aminos', brand: 'momentous', category: 'supplements', price: 58, rating: 4.8, reviews: 74, image: u('photo-1505751172876-fa1923c5c528'), badges: ['featured'], stock: 42, sellerId: 's4', description: 'Essential amino acids for muscle repair before or after training.', specs: ['EAA formula', 'Light citrus', 'Zero sugar', 'Travel tin'] }),
  p({ name: 'Thorne Pre-Workout Elite', brand: 'thorne', category: 'supplements', price: 54, rating: 4.7, reviews: 112, image: u('photo-1517836357463-d25dfeac3438'), badges: ['flashSale'], flashPercent: 12, originalPrice: 61, stock: 28, sellerId: 's4', description: 'Clean energy, focus and pump support without artificial dyes.', specs: ['Caffeine + L-citrulline', 'NSF Certified', 'Berry', '20 servings'] }),
  p({ name: 'AG1 Plant Protein Blend', brand: 'ag1', category: 'supplements', price: 79, rating: 4.8, reviews: 88, image: u('photo-1622484211148-c6b9d51f506f'), badges: ['newArrival'], stock: 26, sellerId: 's4', description: 'Plant-based protein with digestive enzymes for daily performance.', specs: ['20g plant protein', 'Enzymes', 'Chocolate', 'Vegan'] }),

  // Elite sports
  p({ name: 'Honma Beres 5-Star Golf Set', brand: 'honma', category: 'leisure', price: 28000, rating: 5, reviews: 10, image: u('photo-1535131749006-b7f58c99034b'), badges: ['rare', 'featured'], stock: 2, sellerId: 's4', description: 'Full set finished in 24K gold and platinum, hand-crafted in Sakata, Japan.', specs: ['24K gold accents', 'Platinum ferrules', 'ARMRQ shafts', 'Made in Japan'] }),
  p({ name: 'Honma Five-Star Gold Driver', brand: 'honma', category: 'leisure', price: 4800, rating: 4.9, reviews: 18, image: u('photo-1587174486073-ae5e5cff23aa'), badges: ['newArrival'], stock: 4, sellerId: 's4', description: 'Ultra-light titanium driver with 24K gold detailing.', specs: ['Titanium head', '24K gold', '10.5° loft', 'Made in Japan'] }),
  p({ name: 'Hermès Allegro Saddle', brand: 'hermes', category: 'leisure', price: 9800, rating: 5, reviews: 7, image: u('photo-1553284965-83fd3e82fa5a'), badges: ['luxury'], stock: 2, sellerId: 's4', description: 'Hand-crafted show-jumping saddle by the original Parisian saddler.', specs: ['Calfskin', 'Hand-stitched', 'Made to measure', 'Made in France'] }),
  p({ name: 'Moncler Grenoble Down Ski Suit', brand: 'moncler', category: 'leisure', price: 3950, rating: 4.8, reviews: 29, image: u('photo-1551524559-8af4e6624178'), badges: ['newArrival'], stock: 6, sellerId: 's4', description: 'Technical down ski suit built for the slopes of Courchevel and St. Moritz.', specs: ['Goose down', 'Waterproof shell', 'Recco reflector', 'Removable hood'] }),
  p({ name: 'Riva Aquariva Riviera Private Day Charter', brand: 'riva', category: 'leisure', price: 12000, rating: 5, reviews: 6, image: u('photo-1567899378494-47b22a2ae96a'), badges: ['rare', 'featured'], stock: 3, sellerId: 's4', description: 'A private day aboard a legendary Riva with captain, crew and gourmet lunch on the Riviera.', specs: ['8 hours', 'Captain & crew', 'Gourmet lunch', 'Monaco or Saint-Tropez'] }),

  // Art & collectibles
  p({ name: 'Dutch Floral Still Life, Original Oil', brand: 'ciar-gallery', category: 'art', price: 85000, rating: 5, reviews: 3, image: u('photo-1579783902614-a3fb3927b6a5'), badges: ['rare', 'luxury'], stock: 1, sellerId: 's4', description: 'A museum-quality floral still life in the Dutch Golden Age tradition, with full provenance.', specs: ['Oil on canvas', '90 × 120 cm', 'Certificate of authenticity', 'Full provenance'] }),
  p({ name: 'Contemporary Abstract Canvas, Signed', brand: 'ciar-gallery', category: 'art', price: 24000, rating: 4.9, reviews: 5, image: u('photo-1536924940846-227afb31e2a5'), badges: ['newArrival'], stock: 1, sellerId: 's4', description: 'A vibrant signed abstract work by an internationally exhibited artist.', specs: ['Acrylic on canvas', '120 × 150 cm', 'Signed', 'Gallery certificate'] }),
  p({ name: '19th Century Pastoral Landscape', brand: 'ciar-gallery', category: 'art', price: 46000, rating: 5, reviews: 2, image: u('photo-1578301978693-85fa9c0320b9'), badges: ['rare'], stock: 1, sellerId: 's4', description: 'A serene pastoral landscape in an original gilded frame.', specs: ['Oil on canvas', 'Original gilded frame', 'Restored', 'Expert report'] }),
  p({ name: 'Hermès Samarcande Chess Set', brand: 'hermes', category: 'art', price: 9400, rating: 5, reviews: 6, image: u('photo-1529699211952-734e80c4d42b'), badges: ['luxury'], stock: 2, sellerId: 's4', description: 'Hand-carved pieces on a leather and lacquered wood board.', specs: ['Hand-carved wood', 'Leather board', '32 pieces', 'Made in France'] }),

  // Kids
  p({
    name: 'Bonpoint Cerise Girls Tulle Dress',
    brand: 'bonpoint',
    category: 'kids',
    price: 1850,
    rating: 4.9,
    reviews: 21,
    image: u('photo-1518831959646-742c3a14ebf7'),
    images: [u('photo-1518831959646-742c3a14ebf7'), u('photo-1472162072942-cd5147eb3902')],
    badges: ['newArrival', 'featured'],
    stock: 8,
    colors: ['#f9a8d4', '#f8fafc'],
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    measurements: { height: '92–134 cm', chest: '52–66 cm', waist: '50–59 cm', length: 'Knee length' },
    sizeDetails: { '2-3Y': 'طول 92-98 · صدر 52 · خصر 50 سم', '4-5Y': 'طول 104-110 · صدر 56 · خصر 53 سم', '6-7Y': 'طول 116-122 · صدر 60 · خصر 56 سم', '8-9Y': 'طول 128-134 · صدر 66 · خصر 59 سم' },
    description: 'A signature piece from our girls dresses line — airy cherry-blossom tulle hand-gathered in the Bonpoint Paris ateliers.',
    specs: ['Tulle & cotton voile', 'Hand-gathered skirt', 'Mother-of-pearl buttons', 'Made in France']
  }),
  p({
    name: 'Dior Oblique Boys Wool Suit',
    brand: 'dior',
    category: 'kids',
    price: 2400,
    rating: 4.8,
    reviews: 14,
    image: u('photo-1503454537195-1dcabb73ffb9'),
    badges: ['luxury'],
    stock: 6,
    colors: ['#1e3a8a', '#64748b'],
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y'],
    measurements: { height: '104–146 cm', chest: '56–72 cm', waist: '53–62 cm', length: 'Jacket 44–58 cm' },
    sizeDetails: { '4-5Y': 'طول 104-110 · صدر 56 · خصر 53 سم', '6-7Y': 'طول 116-122 · صدر 60 · خصر 56 سم', '8-9Y': 'طول 128-134 · صدر 66 · خصر 59 سم', '10-11Y': 'طول 140-146 · صدر 72 · خصر 62 سم' },
    description: 'Two-piece boys suits tailoring in cool wool with the iconic Dior Oblique lining — made for ceremonies and family portraits.',
    specs: ['Cool wool twill', 'Oblique lining', 'Two-piece set', 'Made in Italy']
  }),
  p({
    name: 'Jacadi Newborn Baby Sets Gift Box',
    brand: 'jacadi',
    category: 'kids',
    price: 690,
    rating: 4.9,
    reviews: 33,
    image: u('photo-1519340241574-2cec6aef0c01'),
    badges: ['bestSeller'],
    stock: 15,
    colors: ['#f8fafc', '#93c5fd', '#f9a8d4'],
    sizes: ['0-6M', '6-12M', '12-18M'],
    measurements: { height: '50–86 cm', chest: '40–52 cm', length: 'Body 34–46 cm' },
    sizeDetails: { '0-6M': 'طول 50-68 · صدر 40-46 سم', '6-12M': 'طول 68-80 · صدر 46-50 سم', '12-18M': 'طول 80-86 · صدر 50-52 سم' },
    description: 'Our bestselling baby sets: a five-piece layette in organic pima cotton presented in the signature Jacadi gift box.',
    specs: ['5-piece layette', 'Organic pima cotton', 'Gift box included', 'Nickel-free snaps']
  }),
  p({
    name: 'Loro Piana School Wear Cashmere Blazer',
    brand: 'loro-piana',
    category: 'kids',
    price: 1350,
    rating: 4.8,
    reviews: 11,
    image: u('photo-1445796886651-d31a2c15f3c9'),
    badges: ['newArrival'],
    stock: 9,
    colors: ['#1e3a8a', '#111827'],
    sizes: ['6-7Y', '8-9Y', '10-11Y', '12-13Y'],
    measurements: { height: '116–158 cm', chest: '60–78 cm', waist: '56–66 cm', sleeve: '42–54 cm' },
    sizeDetails: { '6-7Y': 'طول 116-122 · صدر 60 · خصر 56 · ذراع 42 سم', '8-9Y': 'طول 128-134 · صدر 66 · خصر 59 · ذراع 46 سم', '10-11Y': 'طول 140-146 · صدر 72 · خصر 62 · ذراع 50 سم', '12-13Y': 'طول 152-158 · صدر 78 · خصر 66 · ذراع 54 سم' },
    description: 'Elevated school wear in baby cashmere: a soft-shouldered blazer that survives the playground and the classroom alike.',
    specs: ['Baby cashmere blend', 'Unlined soft shoulder', 'Machine washable wool', 'Made in Italy']
  }),
  p({
    name: 'Gucci Kids Shoes Web Leather Sneakers',
    brand: 'gucci',
    category: 'kids',
    price: 980,
    rating: 4.7,
    reviews: 27,
    image: u('photo-1519238263530-99bdd11df2ea'),
    badges: ['flashSale'],
    flashPercent: 15,
    stock: 12,
    colors: ['#065f46', '#b91c1c'],
    sizes: ['EU 24', 'EU 26', 'EU 28', 'EU 30', 'EU 32'],
    measurements: { length: 'Insole 15–20 cm', width: 'Standard' },
    sizeDetails: { 'EU 24': 'نعل داخلي 15 سم', 'EU 26': 'نعل داخلي 16.5 سم', 'EU 28': 'نعل داخلي 17.5 سم', 'EU 30': 'نعل داخلي 19 سم', 'EU 32': 'نعل داخلي 20 سم' },
    description: 'Mini kids shoes with the house’s green-red Web stripe, in smooth calf leather with a cushioned insole.',
    specs: ['Calf leather', 'Web stripe', 'Cushioned insole', 'Made in Italy']
  }),
  p({
    name: 'Bonpoint Occasion Wear Silk Ceremony Gown',
    brand: 'bonpoint',
    category: 'kids',
    price: 2950,
    rating: 5,
    reviews: 9,
    image: u('photo-1472162072942-cd5147eb3902'),
    badges: ['rare', 'luxury'],
    stock: 3,
    colors: ['#f8fafc', '#d6c7b0'],
    sizes: ['4-5Y', '6-7Y', '8-9Y', '10-11Y', '12-13Y'],
    measurements: { height: '104–158 cm', chest: '56–78 cm', waist: '53–66 cm', length: 'Floor length' },
    sizeDetails: { '4-5Y': 'طول 104-110 · صدر 56 · خصر 53 سم', '6-7Y': 'طول 116-122 · صدر 60 · خصر 56 سم', '8-9Y': 'طول 128-134 · صدر 66 · خصر 59 سم', '10-11Y': 'طول 140-146 · صدر 72 · خصر 62 سم', '12-13Y': 'طول 152-158 · صدر 78 · خصر 66 سم' },
    description: 'The pinnacle of our occasion wear edit — a silk organza ceremony gown with hand-embroidered smocking.',
    specs: ['Silk organza', 'Hand smocking', 'Sash back', 'Made in France']
  })
]
