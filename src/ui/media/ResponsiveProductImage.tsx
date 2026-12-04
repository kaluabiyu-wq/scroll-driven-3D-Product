type Props = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
};

// Source widths are generated from the actual source dimensions; no false srcset width descriptors.
const dimensionsByImage: Record<string, [number, number]> = {
  'headphone.jpg': [600, 500], 'earbuds.jpg': [2560, 1801], 'speaker.jpg': [800, 800],
  'power-bank.jpg': [1000, 1000], 'usb-box.jpg': [1024, 1024], 'pulse-watch.jpg': [1366, 1366],
  'usb-drive.jpg': [2048, 1536], 'usb-cables.jpg': [1500, 1500],
};

const widthsByImage: Record<string, number[]> = {
  'headphone.jpg': [320, 480, 600],
  'earbuds.jpg': [320, 480, 640, 960, 1280, 1440, 2560],
  'speaker.jpg': [320, 480, 640, 800],
  'power-bank.jpg': [320, 480, 640, 960, 1000],
  'usb-box.jpg': [320, 480, 640, 960, 1024],
  'pulse-watch.jpg': [320, 480, 640, 960, 1280, 1366],
  'usb-drive.jpg': [320, 480, 640, 960, 1280, 1440, 2048],
  'usb-cables.jpg': [320, 480, 640, 960, 1280, 1440, 1500],
};

function responsiveSet(src: string, format: 'avif' | 'webp') {
  const filename = src.split('/').pop() ?? '';
  const base = src.replace(/\.jpe?g$/i, '');
  const widths = widthsByImage[filename] ?? [480];
  return widths.map((width) => `${base}.${width}.${format} ${width}w`).join(', ');
}

export default function ResponsiveProductImage({ src, alt, className, sizes = '(max-width: 700px) 90vw, 42vw', loading = 'lazy', fetchPriority }: Props) {
  const filename = src.split('/').pop() ?? '';
  const [width, height] = dimensionsByImage[filename] ?? [800, 800];
  return (
    <picture>
      <source type="image/avif" srcSet={responsiveSet(src, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={responsiveSet(src, 'webp')} sizes={sizes} />
      <img src={src} alt={alt} className={className} width={width} height={height} sizes={sizes} loading={loading} fetchPriority={fetchPriority} />
    </picture>
  );
}
