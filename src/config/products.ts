import type { ProductVariant } from './variants';

export type ProductHotspot = { id: string; label: string; detail: string; position: [number, number, number] };
export type ProductConfig = {
  id: string; name: string; tagline: string; description: string; price: number | null; currency: string;
  image: string; model: string; mobileModel?: string; scale: number; camera: [number, number, number];
  scrollTiming: { start: number; end: number }; rotationKeys: number[];
  variants: ProductVariant[]; hotspots: ProductHotspot[]; specs: string[];
  story: Record<string, { title: string; text: string }>;
  modelNote?: string;
};

const pictured = (shell: string, accent = '#d7e2eb'): ProductVariant[] => [
  { id: 'as-pictured', name: 'As pictured', shell, accent, foam: shell },
];

const sharedStory = (name: string, design: string, details: string, components: string, use: string, overview: string) => ({
  design: { title: design, text: `Explore the supplied ${name.toLowerCase()} product photograph and its visible design.` },
  sound: { title: details, text: `A closer look at the visible form and details of this ${name.toLowerCase()}.` },
  explode: { title: components, text: `The product image shows the main components and overall construction.` },
  comfort: { title: use, text: `Review the supplied product image to understand its visible form and intended everyday role.` },
  features: { title: overview, text: `This catalogue entry is based on the product photograph supplied with the project. Confirm specifications with the product owner before publishing.` },
});

export const PRODUCTS: ProductConfig[] = [
  {
    id: 'halo-h1', name: 'Headphones', tagline: 'Over-ear headphones',
    description: 'Over-ear headphones shown in the supplied product photograph.',
    price: null, currency: 'USD', image: '/products/headphone.jpg', model: '',
    scale: 1, camera: [0, 0.3, 6.2], scrollTiming: { start: 0, end: 1 },
    rotationKeys: [0.35, 1, 1.9, 2.4, 3, 4.4, Math.PI * 2 + 0.35],
    variants: pictured('#e8e5df', '#c9d4dc'),
    modelNote: 'The supplied photo is the real product reference; the existing scroll-driven headphone geometry is a procedural concept, not an exact 3D scan.',
    hotspots: [
      { id: 'headband', label: 'Headband', detail: 'The supplied image shows the over-ear headband and connecting arms.', position: [0, 1.2, 0] },
      { id: 'earcups', label: 'Ear cups', detail: 'The supplied image shows two cushioned ear cups.', position: [1.1, 0, 0.2] },
    ],
    story: sharedStory('Headphones', 'Over-ear form', 'Ear cup details', 'Headband and ear cups', 'Everyday listening', 'Product overview'),
    specs: ['Over-ear headphone design', 'Padded ear cups visible', 'Light-colored finish shown'],
  },
  {
    id: 'aero-earbuds', name: 'Earbuds', tagline: 'Wireless earbuds and case',
    description: 'A pair of dark wireless earbuds shown beside their charging case.',
    price: null, currency: 'USD', image: '/products/earbuds.jpg', model: '/models/aero-earbuds.glb',
    scale: 1.12, camera: [0, 0.4, 5.8], scrollTiming: { start: 0.06, end: 0.94 },
    rotationKeys: [0.1, 0.9, 1.8, 2.8, 3.8, 5.1, Math.PI * 2 + 0.1],
    variants: pictured('#292c30', '#7f8c96'),
    modelNote: 'The supplied photo is the real product reference; the included GLB is a lightweight category concept model, not an exact scan of this product.',
    hotspots: [
      { id: 'case', label: 'Charging case', detail: 'The supplied image shows a compact charging case.', position: [0, 0, 0] },
      { id: 'buds', label: 'Earbuds', detail: 'Two individual earbuds are visible in the supplied photograph.', position: [0.7, 1.2, 0.1] },
    ],
    story: sharedStory('Earbuds', 'Compact wireless set', 'Earbud and case details', 'Two earbuds and a case', 'Portable listening', 'Product overview'),
    specs: ['Two earbuds shown', 'Charging case shown', 'Dark finish pictured'],
  },
  {
    id: 'sonora-speaker', name: 'Speaker', tagline: 'Portable speaker',
    description: 'A dark cylindrical portable speaker shown in a colorful desktop setup.',
    price: null, currency: 'USD', image: '/products/speaker.jpg', model: '/models/sonora-speaker.glb',
    scale: 1.25, camera: [0, 0.2, 5.6], scrollTiming: { start: 0.02, end: 0.98 },
    rotationKeys: [0, 0.7, 1.7, 2.6, 3.7, 5.2, Math.PI * 2],
    variants: pictured('#252b33', '#7f8c96'),
    modelNote: 'The supplied photo is the real product reference; the included GLB is a lightweight category concept model, not an exact scan of this product.',
    hotspots: [
      { id: 'body', label: 'Speaker body', detail: 'The supplied image shows a tall cylindrical speaker enclosure.', position: [0, 0, 0] },
      { id: 'controls', label: 'Controls', detail: 'Buttons are visible on the side of the speaker.', position: [0, 1.1, 0] },
    ],
    story: sharedStory('Speaker', 'Cylindrical silhouette', 'Visible controls', 'Speaker enclosure and controls', 'Portable audio', 'Product overview'),
    specs: ['Cylindrical speaker form', 'Side buttons visible', 'Dark fabric-style exterior pictured'],
  },
  {
    id: 'power-bank', name: 'Power Bank', tagline: 'Portable power bank',
    description: 'A slim dark power bank with an attached cable, shown on a light stone surface.',
    price: null, currency: 'USD', image: '/products/power-bank.jpg', model: '',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.02, end: 0.98 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    variants: pictured('#25272a', '#9099a2'),
    hotspots: [
      { id: 'body', label: 'Power bank body', detail: 'A slim rectangular body is visible in the photograph.', position: [0, 0, 0] },
      { id: 'cable', label: 'Attached cable', detail: 'A short cable is visibly attached to the power bank.', position: [0.75, -0.4, 0] },
    ],
    story: sharedStory('Power bank', 'Slim portable form', 'Attached cable', 'Power bank and cable', 'Portable charging', 'Product overview'),
    specs: ['Portable rectangular form', 'Attached cable visible', 'Dark finish pictured'],
    modelNote: 'Photo preview — a matching 3D model has not been supplied.',
  },
  {
    id: 'usb-charger', name: 'USB Charger', tagline: 'Wall charger',
    description: 'A compact white wall charger with two round mains pins.',
    price: null, currency: 'USD', image: '/products/usb-box.jpg', model: '',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.02, end: 0.98 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    variants: pictured('#e8e7e2', '#c4ccd2'),
    hotspots: [
      { id: 'charger', label: 'Charger body', detail: 'A compact rectangular charger body is visible.', position: [0, 0, 0] },
      { id: 'pins', label: 'Mains pins', detail: 'Two round mains pins are visible in the photograph.', position: [0.4, 0.5, 0] },
    ],
    story: sharedStory('USB charger', 'Compact wall charger', 'Two-pin plug', 'Charger body and pins', 'Wall charging', 'Product overview'),
    specs: ['Compact charger body', 'Two round mains pins visible', 'White finish pictured'],
    modelNote: 'Photo preview — a matching 3D model has not been supplied.',
  },
  {
    id: 'pulse-watch', name: 'Smartwatch', tagline: 'Wristwatch',
    description: 'A dark wristwatch with a round face and black strap, photographed on a dark fabric background.',
    price: null, currency: 'USD', image: '/products/pulse-watch.jpg', model: '/models/pulse-watch.glb',
    scale: 1.15, camera: [0, 0.2, 5.7], scrollTiming: { start: 0.1, end: 0.9 },
    rotationKeys: [0.2, 0.8, 1.6, 2.7, 3.8, 5.2, Math.PI * 2 + 0.2],
    variants: pictured('#24272c', '#b99b65'),
    modelNote: 'The supplied photo is the real product reference; the included GLB is a lightweight category concept model, not an exact scan of this product.',
    hotspots: [
      { id: 'display', label: 'Watch face', detail: 'A round watch face is visible in the supplied image.', position: [0, 0.2, 0.25] },
      { id: 'strap', label: 'Watch strap', detail: 'A dark strap is visible on both sides of the watch case.', position: [0, -1.05, 0] },
    ],
    story: sharedStory('Smartwatch', 'Round watch face', 'Dial details', 'Watch case and strap', 'Wrist-worn design', 'Product overview'),
    specs: ['Round watch face', 'Dark strap pictured', 'Gold-tone details visible'],
  },
  {
    id: 'usb-drive', name: 'USB Drive', tagline: 'USB storage device',
    description: 'A compact dark USB storage device with a short integrated loop, shown on a light background.',
    price: null, currency: 'USD', image: '/products/usb-drive.jpg', model: '',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.02, end: 0.98 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    variants: pictured('#272a2e', '#9ba6af'),
    hotspots: [
      { id: 'connector', label: 'USB connector', detail: 'A USB connector is visible at one end of the device.', position: [0.6, 0, 0] },
      { id: 'body', label: 'Device body', detail: 'The compact dark device body is visible in the photograph.', position: [-0.2, 0, 0] },
    ],
    story: sharedStory('USB drive', 'Compact storage form', 'Connector detail', 'Connector and device body', 'Portable storage', 'Product overview'),
    specs: ['Compact USB storage form', 'USB connector visible', 'Dark finish pictured'],
    modelNote: 'Photo preview — a matching 3D model has not been supplied.',
  },
  {
    id: 'usb-cables', name: 'USB Cables', tagline: 'USB charging and data cables',
    description: 'Two black USB cables, neatly arranged and secured with reusable ties.',
    price: null, currency: 'USD', image: '/products/usb-cables.jpg', model: '',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.02, end: 0.98 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    variants: pictured('#24272b', '#a4aab1'),
    hotspots: [
      { id: 'cable-one', label: 'Cable one', detail: 'The photograph shows one coiled black cable.', position: [-0.45, 0.2, 0] },
      { id: 'cable-two', label: 'Cable two', detail: 'A second coiled black cable is visible alongside the first.', position: [0.45, -0.2, 0] },
    ],
    story: sharedStory('USB cables', 'Two-cable set', 'Cable ends', 'Two cables and ties', 'Charging and data connections', 'Product overview'),
    specs: ['Two cables pictured', 'Black cable finish', 'Reusable cable ties visible'],
    modelNote: 'Photo preview — a matching 3D model has not been supplied.',
  },
];

export const DEFAULT_PRODUCT_ID = PRODUCTS[0].id;
export const getProduct = (id: string) => PRODUCTS.find((product) => product.id === id) ?? PRODUCTS[0];
