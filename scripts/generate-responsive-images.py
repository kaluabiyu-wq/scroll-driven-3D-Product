"""Create correctly sized AVIF/WebP derivatives from public/products/*.jpg."""
from pathlib import Path
from PIL import Image

ROOT = Path('public/products')
TARGET_WIDTHS = (320, 480, 640, 960, 1280, 1440)

for source in ROOT.glob('*.jpg'):
    image = Image.open(source).convert('RGB')
    widths = sorted({width for width in TARGET_WIDTHS if width <= image.width} | {image.width})
    for width in widths:
        height = round(image.height * width / image.width)
        resized = image if width == image.width else image.resize((width, height), Image.Resampling.LANCZOS)
        stem = f'{source.stem}.{width}'
        resized.save(ROOT / f'{stem}.webp', 'WEBP', quality=82, method=6)
        resized.save(ROOT / f'{stem}.avif', 'AVIF', quality=48, speed=6)
    print(f'{source.name}: {", ".join(map(str, widths))}w')
