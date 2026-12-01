import type { ProductVariant } from './variants';

export type ProductHotspot = { id: string; label: string; detail: string; position: [number, number, number] };
export type ProductConfig = {
  id: string; name: string; tagline: string; description: string; price: number; currency: string;
  model: string; mobileModel?: string; scale: number; camera: [number, number, number];
  scrollTiming: { start: number; end: number }; rotationKeys: number[];
  variants: ProductVariant[]; hotspots: ProductHotspot[]; specs: string[];
  story: Record<string, { title: string; text: string }>;
};

const headphoneFinishes: ProductVariant[] = [
  { id: 'graphite', name: 'Graphite', shell: '#262a33', accent: '#7fe3d1', foam: '#2f333d' },
  { id: 'sand', name: 'Sand', shell: '#b7a58e', accent: '#f0d2a0', foam: '#76695c' },
  { id: 'ice', name: 'Ice', shell: '#b9c8d5', accent: '#8ed8f0', foam: '#526575' },
];
const standardFinishes: ProductVariant[] = [
  { id: 'midnight', name: 'Midnight', shell: '#273246', accent: '#7fe3d1', foam: '#35445a' },
  { id: 'silver', name: 'Silver', shell: '#aebdca', accent: '#d9efff', foam: '#657789' },
  { id: 'coral', name: 'Coral', shell: '#c87969', accent: '#ffd1b8', foam: '#81534f' },
];

export const PRODUCTS: ProductConfig[] = [
  {
    id: 'halo-h1', name: 'Halo H1', tagline: 'Wireless over-ear headphones',
    description: 'Immersive sound, considered comfort and a lightweight steel frame.', price: 249, currency: 'USD',
    model: '', scale: 1, camera: [0, 0.3, 6.2], scrollTiming: { start: 0, end: 1 },
    rotationKeys: [0.35, 1, 1.9, 2.4, 3, 4.4, Math.PI * 2 + 0.35], variants: headphoneFinishes,
    hotspots: [
      { id: 'headband', label: 'Steel headband', detail: 'A spring-steel core keeps the fit light and resilient.', position: [0, 1.2, 0] },
      { id: 'drivers', label: '40 mm drivers', detail: 'Tuned dynamic drivers deliver a balanced, detailed soundstage.', position: [1.1, 0, 0.2] },
      { id: 'cushions', label: 'Memory foam', detail: 'Breathable memory-foam cushions soften the contact points.', position: [-1.05, -0.1, 0.2] },
    ], story: {
      design: { title: 'Built around the head', text: 'A slim steel headband and a floating yoke let the cups settle on any head shape.' },
      sound: { title: '40 mm drivers', text: 'Large dynamic drivers keep the low end full and the high end calm, even at low volume.' },
      explode: { title: 'Every part earns its place', text: 'Cushion, driver, shell and yoke. Four layers on each side, nothing decorative.' },
      comfort: { title: 'Soft where it touches', text: 'Memory-foam cushions wrapped in breathable fabric. Wear them from the first song to the last.' },
      features: { title: 'Made for the long way home', text: 'Up to 40 hours of playback, USB-C charging and simple controls keep the essentials close.' },
    }, specs: ['40 mm dynamic drivers', 'Up to 40-hour battery', 'USB-C charging'],
  },
  {
    id: 'aero-earbuds', name: 'Aero Buds', tagline: 'True wireless earbuds',
    description: 'Pocket-sized wireless audio with a sculpted charging case and soft-touch finish.', price: 159, currency: 'USD',
    model: '/models/aero-earbuds.glb', scale: 1.12, camera: [0, 0.4, 5.8], scrollTiming: { start: 0.06, end: 0.94 },
    rotationKeys: [0.1, 0.9, 1.8, 2.8, 3.8, 5.1, Math.PI * 2 + 0.1], variants: standardFinishes,
    hotspots: [
      { id: 'case', label: 'Pocket charging case', detail: 'A compact case protects and recharges both earbuds between listens.', position: [0, 0, 0] },
      { id: 'buds', label: 'Comfort-fit earbuds', detail: 'Lightweight earpieces are shaped for a secure everyday fit.', position: [0.7, 1.2, 0.1] },
    ], story: {
      design: { title: 'Small by design', text: 'A pocket-sized charging case keeps your everyday listening kit compact and protected.' },
      sound: { title: 'Sound that travels', text: 'Carefully tuned drivers bring clear detail and rich low notes to every playlist.' },
      explode: { title: 'Every detail matters', text: 'The case, stems and soft-fit tips are shaped to work together without extra bulk.' },
      comfort: { title: 'A secure, easy fit', text: 'Lightweight earbuds are shaped for comfortable listening throughout the day.' },
      features: { title: 'Ready between listens', text: 'A compact charging case and intuitive controls keep your audio close at hand.' },
    }, specs: ['Active noise control', '24-hour case battery', 'USB-C charging'],
  },
  {
    id: 'sonora-speaker', name: 'Sonora One', tagline: '360° home speaker',
    description: 'Room-filling sound in a minimal cylindrical silhouette, designed to sit beautifully anywhere.', price: 329, currency: 'USD',
    model: '/models/sonora-speaker.glb', scale: 1.25, camera: [0, 0.2, 5.6], scrollTiming: { start: 0.02, end: 0.98 },
    rotationKeys: [0, 0.7, 1.7, 2.6, 3.7, 5.2, Math.PI * 2], variants: standardFinishes,
    hotspots: [
      { id: 'acoustic-body', label: 'Acoustic enclosure', detail: 'A tuned enclosure helps deliver clear, room-filling playback.', position: [0, 0, 0] },
      { id: 'controls', label: 'Intuitive controls', detail: 'A tactile top control ring keeps volume and playback close at hand.', position: [0, 1.1, 0] },
    ], story: {
      design: { title: 'A quieter kind of statement', text: 'A clean cylindrical silhouette blends into a shelf, side table or studio space.' },
      sound: { title: 'Sound in every direction', text: 'A room-filling acoustic design spreads balanced audio throughout your space.' },
      explode: { title: 'Engineered from the inside out', text: 'A tuned enclosure and intuitive top controls keep the experience simple.' },
      comfort: { title: 'Fits your everyday space', text: 'A compact footprint makes it easy to bring rich sound into any room.' },
      features: { title: 'Made for shared listening', text: 'Wi-Fi, Bluetooth and multi-room support make it easy to enjoy music your way.' },
    }, specs: ['360° room-filling audio', 'Wi-Fi and Bluetooth', 'Multi-room ready'],
  },
  {
    id: 'pulse-watch', name: 'Pulse Watch', tagline: 'Everyday smart watch',
    description: 'A crisp display, comfortable strap and thoughtful essentials for your everyday routine.', price: 279, currency: 'USD',
    model: '/models/pulse-watch.glb', scale: 1.15, camera: [0, 0.2, 5.7], scrollTiming: { start: 0.1, end: 0.9 },
    rotationKeys: [0.2, 0.8, 1.6, 2.7, 3.8, 5.2, Math.PI * 2 + 0.2], variants: standardFinishes,
    hotspots: [
      { id: 'display', label: 'Always-ready display', detail: 'A high-contrast display keeps key information easy to read.', position: [0, 0.2, 0.25] },
      { id: 'strap', label: 'Soft-touch strap', detail: 'A flexible strap is designed for all-day comfort.', position: [0, -1.05, 0] },
      { id: 'crown', label: 'Tactile crown', detail: 'A side crown provides precise, familiar navigation.', position: [0.7, 0, 0] },
    ], story: {
      design: { title: 'Designed for every day', text: 'A refined case and flexible strap balance a clean look with daily comfort.' },
      sound: { title: 'Your day at a glance', text: 'A crisp display keeps useful information clear and easy to reach.' },
      explode: { title: 'Thoughtful by construction', text: 'The case, display, crown and strap each play a role in a simple wearable experience.' },
      comfort: { title: 'Comfort that moves with you', text: 'A soft-touch strap is designed to stay comfortable through work, rest and activity.' },
      features: { title: 'Useful, not complicated', text: 'Activity insights and customizable watch faces put everyday essentials within reach.' },
    }, specs: ['Health and activity insights', 'Customizable watch faces', 'Water resistant design'],
  },
];

export const DEFAULT_PRODUCT_ID = PRODUCTS[0].id;
export const getProduct = (id: string) => PRODUCTS.find((product) => product.id === id) ?? PRODUCTS[0];
