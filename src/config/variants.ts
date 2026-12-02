export type ProductVariant = {
  id: string;
  name: string;
  shell: string;
  accent: string;
  foam: string;
  metalness?: number;
  roughness?: number;
};

export const PRODUCT_VARIANTS: ProductVariant[] = [
  { id: 'graphite', name: 'Graphite', shell: '#262a33', accent: '#7fe3d1', foam: '#2f333d', metalness: 0.48, roughness: 0.3 },
  { id: 'sand', name: 'Sand', shell: '#b7a58e', accent: '#d9bd91', foam: '#76695c', metalness: 0.12, roughness: 0.62 },
  { id: 'ice', name: 'Ice', shell: '#b9c8d5', accent: '#8ed8f0', foam: '#526575', metalness: 0.68, roughness: 0.22 },
];
