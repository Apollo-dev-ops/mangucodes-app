"""Prepare ManguCodes app logo assets from the user-supplied source image.

Source: assets/images/mangucodes-logo-source.png
Run: python3 scripts/prepare-brand-assets.py
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "images"
SOURCE = OUT / "mangucodes-logo-source.png"


def square_source() -> Image.Image:
    image = Image.open(SOURCE).convert("RGB")
    side = min(image.size)
    left = (image.width - side) // 2
    top = (image.height - side) // 2
    # The center-square cut removes only the original black side margins and retains the full mark.
    return image.crop((left, top, left + side, top + side))


def save_rgb(image: Image.Image, name: str, size: int) -> None:
    image.resize((size, size), Image.Resampling.LANCZOS).save(OUT / name, format="PNG", optimize=True)


def main() -> None:
    source = square_source()
    save_rgb(source, "icon.png", 1024)
    save_rgb(source, "brand-mark.png", 512)
    save_rgb(source, "splash-icon.png", 1024)
    save_rgb(source, "favicon.png", 64)

    black = Image.new("RGB", (432, 432), (0, 0, 0))
    black.save(OUT / "android-icon-background.png", format="PNG", optimize=True)

    # Android's adaptive foreground must be transparent outside the mark. Use the source
    # brightness only as alpha, retaining the original colored pixels and black negative space.
    rgba_source = source.convert("RGBA")
    pixels = rgba_source.load()
    for y in range(rgba_source.height):
        for x in range(rgba_source.width):
            red, green, blue, _ = pixels[x, y]
            luminance = round(0.2126 * red + 0.7152 * green + 0.0722 * blue)
            alpha = max(0, min(255, (luminance - 4) * 3))
            pixels[x, y] = (red, green, blue, alpha)

    safe_size = 310
    foreground_mark = rgba_source.resize((safe_size, safe_size), Image.Resampling.LANCZOS)
    foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
    foreground.alpha_composite(foreground_mark, ((432 - safe_size) // 2, (432 - safe_size) // 2))
    foreground.save(OUT / "android-icon-foreground.png", format="PNG", optimize=True)

    monochrome = Image.new("RGBA", foreground.size, (255, 255, 255, 0))
    monochrome.putalpha(foreground.getchannel("A"))
    monochrome.save(OUT / "android-icon-monochrome.png", format="PNG", optimize=True)

    for name in (
        "icon.png",
        "brand-mark.png",
        "splash-icon.png",
        "favicon.png",
        "android-icon-background.png",
        "android-icon-foreground.png",
        "android-icon-monochrome.png",
    ):
        print(f"wrote {OUT / name}")


if __name__ == "__main__":
    main()
