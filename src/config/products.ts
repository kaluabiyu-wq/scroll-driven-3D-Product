export type ProductVariant = {
  id: string;
  name: string;
  shell: string;
  accent: string;
  foam: string;
  metalness?: number;
  roughness?: number;
};
export type ProductHotspot = {
  id: string;
  label: string;
  detail: string;
  position: [number, number, number];
  /** False when this is a conceptual anchor rather than a named GLB node. */
  meshNode?: boolean;
};
export type PartConfig = { name: string; dir: [number, number, number]; distance: number; delay: number };
export type ProductExplodeTiming = { in: readonly [number, number]; out: readonly [number, number] };
export type ProductCameraKey = { position: [number, number, number]; lookAt: [number, number, number] };
export type ProductConfig = {
  id: string; name: string; tagline: string; description: string; price: number | null; priceIsPlaceholder?: boolean; currency: string;
  image: string; model: string; mobileModel?: string; scale: number; camera: [number, number, number];
  scrollTiming: { start: number; end: number }; rotationKeys: number[];
  cameraPath?: ProductCameraKey[]; cameraFovKeys?: number[]; explodeTiming?: ProductExplodeTiming; explodeParts?: PartConfig[];
  variants: ProductVariant[]; hotspots: ProductHotspot[]; specs: string[];
  story: Record<string, { title: string; text: string }>;
  modelNote?: string;
};

const pictured = (shell: string, accent = '#d7e2eb'): ProductVariant[] => [
  { id: 'as-pictured', name: 'As pictured', shell, accent, foam: shell, metalness: 0.35, roughness: 0.34 },
  { id: 'sand', name: 'Sand', shell: '#b7a58e', accent: '#d9bd91', foam: '#76695c', metalness: 0.12, roughness: 0.62 },
  { id: 'ice', name: 'Ice', shell: '#b9c8d5', accent: '#8ed8f0', foam: '#526575', metalness: 0.68, roughness: 0.22 },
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
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/headphone.jpg', model: '/models/halo-headphones.glb', mobileModel: '/models/halo-headphones.mobile.glb',
    scale: 1, camera: [0, 0.3, 6.2], scrollTiming: { start: 0, end: 1 },
    rotationKeys: [0.35, 1, 1.9, 2.4, 3, 4.4, Math.PI * 2 + 0.35],
    cameraPath: [
      { position: [0, 0.3, 6.2], lookAt: [0, 0, 0] },
      { position: [3.4, 1.0, 4.6], lookAt: [0, 0.2, 0] },
      { position: [-1.2, 0.2, 3.0], lookAt: [-1.0, 0, 0] },
      { position: [0, 1.8, 8.4], lookAt: [0, 0, 0] },
      { position: [1.6, -0.1, 3.6], lookAt: [1.0, 0, 0] },
      { position: [-2.6, 0.9, 5.2], lookAt: [0, 0.1, 0] },
      { position: [0, 0.3, 6.0], lookAt: [0, 0, 0] },
    ],
    cameraFovKeys: [38, 36, 30, 40, 34, 36, 38],
    explodeTiming: { in: [0.48, 0.68], out: [0.68, 0.82] },
    explodeParts: [
      { name: 'headband', dir: [0, 1, 0], distance: 0.9, delay: 0 },
      { name: 'yoke_l', dir: [-0.4, 1, 0], distance: 0.9, delay: 0.1 },
      { name: 'yoke_r', dir: [0.4, 1, 0], distance: 0.9, delay: 0.1 },
      { name: 'cushion_l', dir: [1, 0, 0], distance: 0.55, delay: 0 },
      { name: 'cushion_r', dir: [-1, 0, 0], distance: 0.55, delay: 0 },
      { name: 'driver_l', dir: [-1, 0, 0], distance: 0.55, delay: 0.2 },
      { name: 'driver_r', dir: [1, 0, 0], distance: 0.55, delay: 0.2 },
      { name: 'cup_l', dir: [-1, 0, 0], distance: 1.5, delay: 0.3 },
      { name: 'cup_r', dir: [1, 0, 0], distance: 1.5, delay: 0.3 },
      { name: 'logo_l', dir: [-1, 0, 0], distance: 2.3, delay: 0.45 },
      { name: 'logo_r', dir: [1, 0, 0], distance: 2.3, delay: 0.45 },
    ],
    variants: pictured('#e8e5df', '#c9d4dc'),
    modelNote: 'The supplied photo is the real product reference; the existing scroll-driven headphone geometry remains procedural; a separate GLB companion is supplied for AR and low-tier viewing, not as an exact 3D scan.',
    hotspots: [
      { id: 'headband', label: 'Headband', detail: 'The supplied image shows the over-ear headband and connecting arms.', position: [0, 1.2, 0] },
      { id: 'earcups', meshNode: false, label: 'Ear cups', detail: 'The supplied image shows two cushioned ear cups.', position: [1.1, 0, 0.2] },
    ],
    story: sharedStory('Headphones', 'Over-ear form', 'Ear cup details', 'Headband and ear cups', 'Everyday listening', 'Product overview'),
    specs: ['Over-ear headphone design', 'Padded ear cups visible', 'Light-colored finish shown'],
  },
  {
    id: 'aero-earbuds', name: 'Earbuds', tagline: 'Wireless earbuds and case',
    description: 'A pair of dark wireless earbuds shown beside their charging case.',
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/earbuds.jpg', model: '/models/aero-earbuds.glb', mobileModel: '/models/aero-earbuds.mobile.glb',
    scale: 1.12, camera: [0, 0.4, 5.8], scrollTiming: { start: 0.06, end: 0.94 },
    rotationKeys: [0.1, 0.9, 1.8, 2.8, 3.8, 5.1, Math.PI * 2 + 0.1],
    cameraPath: [
          { position: [0, 0.35, 5.8], lookAt: [0, 0.1, 0] },
          { position: [-2.1, 0.8, 4.3], lookAt: [-0.35, 0.2, 0] },
          { position: [1.7, 0.3, 3.5], lookAt: [0.45, 0.65, 0] },
          { position: [0, 1.45, 7.1], lookAt: [0, 0.2, 0] },
          { position: [0.2, 0.35, 5.6], lookAt: [0, 0.15, 0] },
        ],
        explodeTiming: { in: [0.43, 0.59], out: [0.7, 0.84] },
        explodeParts: [
          { name: 'case_lid', dir: [0, 1, 0], distance: 0.65, delay: 0 },
          { name: 'bud_l', dir: [-1, 0.8, 0], distance: 0.85, delay: 0.12 },
          { name: 'bud_r', dir: [1, 0.8, 0], distance: 0.85, delay: 0.12 },
          { name: 'stem_l', dir: [-1, 0, 0], distance: 0.55, delay: 0.25 },
          { name: 'stem_r', dir: [1, 0, 0], distance: 0.55, delay: 0.25 },
          { name: 'tip_l', dir: [-1, 1, 0], distance: 0.45, delay: 0.35 },
          { name: 'tip_r', dir: [1, 1, 0], distance: 0.45, delay: 0.35 },
        ],
    variants: pictured('#292c30', '#7f8c96'),
    modelNote: 'The supplied photo is the real product reference; the included GLB is original procedural geometry refined against the supplied photograph, not an exact scan.',
    hotspots: [
      { id: 'case', label: 'Charging case', detail: 'The supplied image shows a compact charging case.', position: [0, 0, 0] },
      { id: 'bud_l', label: 'Left earbud', detail: 'One of the two individual earbuds visible in the supplied photograph.', position: [-0.48, 0.72, 0.1] },
      { id: 'bud_r', label: 'Right earbud', detail: 'The second individual earbud visible in the supplied photograph.', position: [0.48, 0.72, 0.1] },
    ],
    story: sharedStory('Earbuds', 'Compact wireless set', 'Earbud and case details', 'Two earbuds and a case', 'Portable listening', 'Product overview'),
    specs: ['Two earbuds shown', 'Charging case shown', 'Dark finish pictured'],
  },
  {
    id: 'sonora-speaker', name: 'Speaker', tagline: 'Portable speaker',
    description: 'A dark cylindrical portable speaker shown in a colorful desktop setup.',
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/speaker.jpg', model: '/models/sonora-speaker.glb', mobileModel: '/models/sonora-speaker.mobile.glb',
    scale: 1.25, camera: [0, 0.2, 5.6], scrollTiming: { start: 0.02, end: 0.98 },
    rotationKeys: [0, 0.7, 1.7, 2.6, 3.7, 5.2, Math.PI * 2],
    cameraPath: [
          { position: [0, 0.3, 5.8], lookAt: [0, 0, 0] },
          { position: [-2.5, 0.6, 4.1], lookAt: [-0.5, 0, 0] },
          { position: [2.2, 0.1, 3.5], lookAt: [0.8, 0, 0] },
          { position: [0, 1.8, 7.4], lookAt: [0, 0, 0] },
          { position: [0.2, 0.45, 5.4], lookAt: [0, 0, 0] },
        ],
        explodeTiming: { in: [0.46, 0.62], out: [0.72, 0.86] },
        explodeParts: [
          { name: 'endcap_l', dir: [-1, 0, 0], distance: 0.55, delay: 0 },
          { name: 'endcap_r', dir: [1, 0, 0], distance: 0.55, delay: 0 },
          { name: 'grille_l', dir: [-1, 0, 0], distance: 0.9, delay: 0.15 },
          { name: 'grille_r', dir: [1, 0, 0], distance: 0.9, delay: 0.15 },
          { name: 'control_panel', dir: [0, 1, 0], distance: 0.45, delay: 0.28 },
          { name: 'button_1', dir: [-1, 1, 0], distance: 0.35, delay: 0.4 },
          { name: 'button_2', dir: [0, 1, 0], distance: 0.35, delay: 0.4 },
          { name: 'button_3', dir: [1, 1, 0], distance: 0.35, delay: 0.4 },
        ],
    variants: pictured('#252b33', '#7f8c96'),
    modelNote: 'The supplied photo is the real product reference; the included GLB is original procedural geometry refined against the supplied photograph, not an exact scan.',
    hotspots: [
      { id: 'body', label: 'Speaker body', detail: 'The supplied image shows a tall cylindrical speaker enclosure.', position: [0, 0, 0] },
      { id: 'control_panel', label: 'Controls', detail: 'Buttons are visible on the side of the speaker.', position: [0, 1.1, 0] },
    ],
    story: sharedStory('Speaker', 'Cylindrical silhouette', 'Visible controls', 'Speaker enclosure and controls', 'Portable audio', 'Product overview'),
    specs: ['Cylindrical speaker form', 'Side buttons visible', 'Dark fabric-style exterior pictured'],
  },
  {
    id: 'power-bank', name: 'Power Bank', tagline: 'Portable power bank',
    description: 'A slim dark power bank with an attached cable, shown on a light stone surface.',
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/power-bank.jpg', model: '/models/power-bank.glb', mobileModel: '/models/power-bank.mobile.glb',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.08, end: 0.92 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    cameraPath: [
          { position: [0, 0.25, 5.9], lookAt: [0, 0, 0] },
          { position: [-2.3, 0.9, 4.5], lookAt: [-0.35, 0, 0] },
          { position: [1.9, -0.25, 3.6], lookAt: [0.65, -0.2, 0] },
          { position: [0, 1.5, 7.5], lookAt: [0, 0, 0] },
          { position: [0.2, 0.25, 5.5], lookAt: [0, 0, 0] },
        ],
        explodeTiming: { in: [0.45, 0.61], out: [0.71, 0.85] },
        explodeParts: [
          { name: 'edge_trim', dir: [0, -1, 0], distance: 0.35, delay: 0 },
          { name: 'cable', dir: [1, -0.5, 0], distance: 0.8, delay: 0.12 },
          { name: 'cable_connector', dir: [1, 0.2, 0], distance: 0.65, delay: 0.24 },
          { name: 'status_leds', dir: [0, 1, 0], distance: 0.28, delay: 0.35 },
        ],
    variants: pictured('#25272a', '#9099a2'),
    hotspots: [
      { id: 'body', label: 'Power bank body', detail: 'A slim rectangular body is visible in the photograph.', position: [0, 0, 0] },
      { id: 'cable', label: 'Attached cable', detail: 'A short cable is visibly attached to the power bank.', position: [0.75, -0.4, 0] },
    ],
    story: sharedStory('Power bank', 'Slim portable form', 'Attached cable', 'Power bank and cable', 'Portable charging', 'Product overview'),
    specs: ['Portable rectangular form', 'Attached cable visible', 'Dark finish pictured'],
    modelNote: 'The included GLB is original procedural geometry proportioned against the supplied photograph, not an exact scan.',
  },
  {
    id: 'usb-charger', name: 'USB Charger', tagline: 'Wall charger',
    description: 'A compact white wall charger with two round mains pins.',
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/usb-box.jpg', model: '/models/usb-charger.glb', mobileModel: '/models/usb-charger.mobile.glb',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.04, end: 0.96 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    cameraPath: [
          { position: [0, 0.3, 5.6], lookAt: [0, 0.15, 0] },
          { position: [-2, 0.75, 4.1], lookAt: [-0.25, 0.4, 0] },
          { position: [1.8, 0.1, 3.4], lookAt: [0.1, 0.2, 0] },
          { position: [0, 1.7, 7.1], lookAt: [0, 0.3, 0] },
          { position: [0.15, 0.35, 5.3], lookAt: [0, 0.15, 0] },
        ],
        explodeTiming: { in: [0.48, 0.64], out: [0.73, 0.87] },
        explodeParts: [
          { name: 'pins', dir: [-0.6, 1, 0], distance: 0.75, delay: 0 },
          { name: 'pin_right', dir: [0.6, 1, 0], distance: 0.75, delay: 0.08 },
          { name: 'usb_port', dir: [0, 0, 1], distance: 0.42, delay: 0.2 },
          { name: 'port_insert', dir: [0, 0, 1], distance: 0.62, delay: 0.32 },
        ],
    variants: pictured('#e8e7e2', '#c4ccd2'),
    hotspots: [
      { id: 'charger', label: 'Charger body', detail: 'A compact rectangular charger body is visible.', position: [0, 0, 0] },
      { id: 'pins', label: 'Mains pins', detail: 'Two round mains pins are visible in the photograph.', position: [0.4, 0.5, 0] },
    ],
    story: sharedStory('USB charger', 'Compact wall charger', 'Two-pin plug', 'Charger body and pins', 'Wall charging', 'Product overview'),
    specs: ['Compact charger body', 'Two round mains pins visible', 'White finish pictured'],
    modelNote: 'The included GLB is original procedural geometry proportioned against the supplied photograph, not an exact scan.',
  },
  {
    id: 'pulse-watch', name: 'Smartwatch', tagline: 'Wristwatch',
    description: 'A dark wristwatch with a round face and black strap, photographed on a dark fabric background.',
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/pulse-watch.jpg', model: '/models/pulse-watch.glb', mobileModel: '/models/pulse-watch.mobile.glb',
    scale: 1.15, camera: [0, 0.2, 5.7], scrollTiming: { start: 0.1, end: 0.9 },
    rotationKeys: [0.2, 0.8, 1.6, 2.7, 3.8, 5.2, Math.PI * 2 + 0.2],
    cameraPath: [
          { position: [0, 0.35, 5.9], lookAt: [0, 0, 0] },
          { position: [-2.2, 0.8, 4.4], lookAt: [-0.2, 0.25, 0] },
          { position: [1.8, 0.3, 3.4], lookAt: [0.45, 0, 0] },
          { position: [0, 2.1, 7.6], lookAt: [0, 0, 0] },
          { position: [0.15, 0.4, 5.6], lookAt: [0, 0, 0] },
        ],
        explodeTiming: { in: [0.42, 0.6], out: [0.7, 0.84] },
        explodeParts: [
          { name: 'strap_top', dir: [0, 1, 0], distance: 0.8, delay: 0 },
          { name: 'strap_bottom', dir: [0, -1, 0], distance: 0.8, delay: 0 },
          { name: 'bezel', dir: [0, 0, 1], distance: 0.42, delay: 0.12 },
          { name: 'display', dir: [0, 0, 1], distance: 0.72, delay: 0.2 },
          { name: 'crown', dir: [1, 0, 0], distance: 0.42, delay: 0.3 },
          { name: 'button_top', dir: [1, 1, 0], distance: 0.35, delay: 0.38 },
          { name: 'button_bottom', dir: [1, -1, 0], distance: 0.35, delay: 0.42 },
        ],
    variants: pictured('#24272c', '#b99b65'),
    modelNote: 'The supplied photo is the real product reference; the included GLB is original procedural geometry refined against the supplied photograph, not an exact scan.',
    hotspots: [
      { id: 'display', label: 'Watch face', detail: 'A round watch face is visible in the supplied image.', position: [0, 0.2, 0.25] },
      { id: 'strap_top', label: 'Watch strap', detail: 'A dark strap is visible on both sides of the watch case.', position: [0, -1.05, 0] },
    ],
    story: sharedStory('Smartwatch', 'Round watch face', 'Dial details', 'Watch case and strap', 'Wrist-worn design', 'Product overview'),
    specs: ['Round watch face', 'Dark strap pictured', 'Gold-tone details visible'],
  },
  {
    id: 'usb-drive', name: 'USB Drive', tagline: 'USB storage device',
    description: 'A compact dark USB storage device with a short integrated loop, shown on a light background.',
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/usb-drive.jpg', model: '/models/usb-drive.glb', mobileModel: '/models/usb-drive.mobile.glb',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.03, end: 0.97 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    cameraPath: [
          { position: [0, 0.3, 5.7], lookAt: [0, 0, 0] },
          { position: [-2.4, 0.65, 4.2], lookAt: [-0.55, 0, 0] },
          { position: [1.8, 0.2, 3.4], lookAt: [0.65, 0, 0] },
          { position: [0, 1.6, 7.2], lookAt: [0, 0, 0] },
          { position: [0.2, 0.3, 5.4], lookAt: [0, 0, 0] },
        ],
        explodeTiming: { in: [0.44, 0.6], out: [0.7, 0.84] },
        explodeParts: [
          { name: 'cap', dir: [-1, 0, 0], distance: 0.55, delay: 0 },
          { name: 'connector', dir: [1, 0, 0], distance: 0.55, delay: 0.12 },
          { name: 'connector_tip', dir: [1, 0, 0], distance: 0.78, delay: 0.22 },
          { name: 'loop', dir: [-1, 1, 0], distance: 0.4, delay: 0.34 },
        ],
    variants: pictured('#272a2e', '#9ba6af'),
    hotspots: [
      { id: 'connector', label: 'USB connector', detail: 'A USB connector is visible at one end of the device.', position: [0.6, 0, 0] },
      { id: 'body', label: 'Device body', detail: 'The compact dark device body is visible in the photograph.', position: [-0.2, 0, 0] },
    ],
    story: sharedStory('USB drive', 'Compact storage form', 'Connector detail', 'Connector and device body', 'Portable storage', 'Product overview'),
    specs: ['Compact USB storage form', 'USB connector visible', 'Dark finish pictured'],
    modelNote: 'The included GLB is original procedural geometry proportioned against the supplied photograph, not an exact scan.',
  },
  {
    id: 'usb-cables', name: 'USB Cables', tagline: 'USB charging and data cables',
    description: 'Two black USB cables, neatly arranged and secured with reusable ties.',
    price: 49.99, priceIsPlaceholder: true, currency: 'USD', image: '/products/usb-cables.jpg', model: '/models/usb-cables.glb', mobileModel: '/models/usb-cables.mobile.glb',
    scale: 1.1, camera: [0, 0.25, 5.8], scrollTiming: { start: 0.12, end: 0.88 },
    rotationKeys: [0, 0.8, 1.6, 2.5, 3.4, 5.1, Math.PI * 2],
    cameraPath: [
          { position: [0, 0.35, 6.1], lookAt: [0, 0, 0] },
          { position: [-2.3, 0.75, 4.5], lookAt: [-0.65, 0, 0] },
          { position: [2.2, 0.2, 4.0], lookAt: [0.65, 0, 0] },
          { position: [0, 1.7, 7.8], lookAt: [0, 0, 0] },
          { position: [0.2, 0.35, 5.8], lookAt: [0, 0, 0] },
        ],
        explodeTiming: { in: [0.47, 0.63], out: [0.73, 0.87] },
        explodeParts: [
          { name: 'cable_one', dir: [-1, 0, 0], distance: 0.65, delay: 0 },
          { name: 'cable_two', dir: [1, 0, 0], distance: 0.65, delay: 0 },
          { name: 'tie_one', dir: [-1, 1, 0], distance: 0.4, delay: 0.18 },
          { name: 'tie_two', dir: [1, 1, 0], distance: 0.4, delay: 0.18 },
          { name: 'connector_one', dir: [-1, -0.5, 0], distance: 0.5, delay: 0.32 },
          { name: 'connector_two', dir: [1, -0.5, 0], distance: 0.5, delay: 0.32 },
          { name: 'connector_tip_one', dir: [-1, -0.5, 0], distance: 0.7, delay: 0.42 },
          { name: 'connector_tip_two', dir: [1, -0.5, 0], distance: 0.7, delay: 0.42 },
        ],
    variants: pictured('#24272b', '#a4aab1'),
    hotspots: [
      { id: 'cable_one', label: 'Cable one', detail: 'The photograph shows one coiled black cable.', position: [-0.45, 0.2, 0] },
      { id: 'cable_two', label: 'Cable two', detail: 'A second coiled black cable is visible alongside the first.', position: [0.45, -0.2, 0] },
    ],
    story: sharedStory('USB cables', 'Two-cable set', 'Cable ends', 'Two cables and ties', 'Charging and data connections', 'Product overview'),
    specs: ['Two cables pictured', 'Black cable finish', 'Reusable cable ties visible'],
    modelNote: 'The included GLB is original procedural geometry proportioned against the supplied photograph, not an exact scan.',
  },
];

export const DEFAULT_PRODUCT_ID = PRODUCTS[0].id;
export const getProduct = (id: string) => PRODUCTS.find((product) => product.id === id) ?? PRODUCTS[0];
