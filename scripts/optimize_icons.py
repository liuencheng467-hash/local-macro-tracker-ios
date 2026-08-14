from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
paths = [
    root / "assets/images/icon.png",
    root / "assets/images/splash-icon.png",
    root / "assets/images/favicon.png",
    root / "assets/images/android-icon-foreground.png",
]

for path in paths:
    source = Image.open(path).convert("RGBA")
    for size in (1024, 768, 512):
        image = source.copy()
        image.thumbnail((size, size), Image.Resampling.LANCZOS)
        palette = image.convert("P", palette=Image.Palette.ADAPTIVE, colors=256)
        palette.save(path, optimize=True, compress_level=9)
        if path.stat().st_size < 900_000:
            break
    print(f"{path.name}: {path.stat().st_size} bytes")
