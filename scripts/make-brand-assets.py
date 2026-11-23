#!/usr/bin/env python3
"""
Builds every app icon / splash image from the two brand source files:

  assets/brand/logo-light.png   1024², the logo on a light (white) background
  assets/brand/logo-dark.png    1024², the same logo on the dark background

Outputs (all committed; re-run after changing a source file):

  assets/brand/logo-mark.png        the pin alone on a transparent background
  assets/icon.png                   app icon (iOS light + default)   = logo-light
  assets/icon-dark.png              iOS dark-mode icon               = logo-dark
  assets/android-icon-foreground.png  adaptive icon foreground (pin inside the safe zone)
  assets/android-icon-monochrome.png  Android 13+ themed icon (pin silhouette, details cut out)
  assets/splash-icon.png            splash image (transparent pin; background colour is in app.json)
  assets/favicon.png                web favicon (48²)

The transparent mark is recovered exactly (anti-aliased edges included) from the two
sources: the art is identical, only the background differs, so for each pixel
  light - dark = (1 - alpha) * (bgLight - bgDark).

Run:  python3 scripts/make-brand-assets.py      (needs Pillow: pip install pillow)
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
BRAND = ASSETS / "brand"
SIZE = 1024


def load(name: str) -> Image.Image:
    img = Image.open(BRAND / name).convert("RGB")
    if img.size != (SIZE, SIZE):
        img = img.resize((SIZE, SIZE), Image.LANCZOS)
    return img


def extract_mark(light: Image.Image, dark: Image.Image) -> Image.Image:
    bg_l = light.getpixel((2, 2))
    bg_d = dark.getpixel((2, 2))
    span = [max(1, bl - bd) for bl, bd in zip(bg_l, bg_d)]
    out = Image.new("RGBA", light.size)
    lp, dp, op = light.load(), dark.load(), out.load()
    for y in range(SIZE):
        for x in range(SIZE):
            l, d = lp[x, y], dp[x, y]
            a = 1 - sum((l[c] - d[c]) / span[c] for c in range(3)) / 3
            a = min(1.0, max(0.0, a))
            if a < 0.004:
                op[x, y] = (0, 0, 0, 0)
                continue
            # Un-premultiply against the dark background to get the true colour.
            rgb = tuple(min(255, max(0, round((d[c] - (1 - a) * bg_d[c]) / a))) for c in range(3))
            op[x, y] = (*rgb, round(a * 255))
    return out.crop(out.getbbox())


def on_canvas(mark: Image.Image, canvas: int, mark_height: int) -> Image.Image:
    """The mark centred on a transparent square canvas, scaled to `mark_height`."""
    w, h = mark.size
    scaled = mark.resize((round(w * mark_height / h), mark_height), Image.LANCZOS)
    out = Image.new("RGBA", (canvas, canvas), (0, 0, 0, 0))
    out.paste(scaled, ((canvas - scaled.width) // 2, (canvas - scaled.height) // 2), scaled)
    return out


def monochrome(mark_canvas: Image.Image) -> Image.Image:
    """White silhouette of the pin with the light face/book details cut out (Android themed icon)."""
    out = Image.new("RGBA", mark_canvas.size, (0, 0, 0, 0))
    src, dst = mark_canvas.load(), out.load()
    for y in range(mark_canvas.height):
        for x in range(mark_canvas.width):
            r, g, b, a = src[x, y]
            if a == 0:
                continue
            lightness = (r + g + b) / 3
            # Purple (~145) stays solid, white details (~255) become holes; smooth in between.
            keep = min(1.0, max(0.0, (235 - lightness) / 60))
            dst[x, y] = (255, 255, 255, round(a * keep))
    return out


def main() -> None:
    light, dark = load("logo-light.png"), load("logo-dark.png")
    mark = extract_mark(light, dark)
    mark.save(BRAND / "logo-mark.png", optimize=True)

    light.save(ASSETS / "icon.png", optimize=True)
    dark.save(ASSETS / "icon-dark.png", optimize=True)

    # Adaptive icons are masked to a circle/squircle: keep the pin inside the central
    # ~61% safe zone (66 dp of 108 dp), so ~58% of the canvas height.
    fg = on_canvas(mark, SIZE, round(SIZE * 0.58))
    fg.save(ASSETS / "android-icon-foreground.png", optimize=True)
    monochrome(fg).save(ASSETS / "android-icon-monochrome.png", optimize=True)

    on_canvas(mark, SIZE, round(SIZE * 0.92)).save(ASSETS / "splash-icon.png", optimize=True)
    light.resize((48, 48), Image.LANCZOS).save(ASSETS / "favicon.png", optimize=True)
    print("✔ brand assets written")


if __name__ == "__main__":
    main()
