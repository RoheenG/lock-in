#!/usr/bin/env python3
"""
Store marketing images for the App Store + Google Play (docs/STORE_LISTING.md).

  Screenshots: raw phone screenshots in assets/store/raw/<lang>/  (see assets/store/screens.json)
               → assets/store/out/ios/<lang>/NN-name.png   1320 × 2868  (iPhone 6.9")
               → assets/store/out/play/<lang>/NN-name.png  1080 × 1920  (Play phone, 9:16)
  Feature graphic (Google Play): assets/store/feature-graphic-<lang>.png   1024 × 500

Each screenshot = a pastel background from our light theme (src/theme/tokens.ts), a Nunito
headline + subtitle (EN / FR from screens.json) and the raw screenshot inside a rounded phone
frame. French falls back to the English raw screenshot when raw/fr/ doesn't have it.

Run (needs Pillow and `npm ci` for the Nunito fonts):
  python3 scripts/make-store-screenshots.py                   # everything
  python3 scripts/make-store-screenshots.py --only feature    # just the feature graphic
  python3 scripts/make-store-screenshots.py --raw-dir DIR --out-dir DIR   # other folders
"""
import argparse
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
STORE = ROOT / "assets" / "store"
FONTS = ROOT / "node_modules" / "@expo-google-fonts" / "nunito"
SIZES = {"ios": (1320, 2868), "play": (1080, 1920)}
LANGS = ("en", "fr")
SS = 4  # supersampling for smooth rounded corners


def light_palette() -> dict[str, str]:
    """The LIGHT palette from tokens.ts, so store images match the app."""
    src = (ROOT / "src" / "theme" / "tokens.ts").read_text()
    block = src[src.index("const lightColors = {") : src.index("};", src.index("const lightColors = {"))]
    return dict(re.findall(r"(\w+): '(#[0-9A-Fa-f]{6})'", block))


def font(weight: str, size: int) -> ImageFont.FreeTypeFont:
    path = FONTS / weight / f"Nunito_{weight}.ttf"
    if not path.exists():
        sys.exit(f"Missing {path}. Run `npm ci` first (the fonts come from @expo-google-fonts/nunito).")
    return ImageFont.truetype(str(path), size)


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        test = f"{line} {word}".strip()
        if draw.textlength(test, font=fnt) <= width or not line:
            line = test
        else:
            lines.append(line)
            line = word
    return lines + [line]


def balanced(draw, text: str, fnt, max_lines: int) -> list[str]:
    """One line, or for two lines the split whose longer line is shortest (no lonely last word)."""
    words = text.split()
    if max_lines < 2 or len(words) < 2:
        return [text]
    splits = [(" ".join(words[:k]), " ".join(words[k:])) for k in range(1, len(words))]
    return list(min(splits, key=lambda ab: max(draw.textlength(ab[0], font=fnt), draw.textlength(ab[1], font=fnt))))


def fit_text(draw, text, weight, start, min_size, width, max_lines):
    """Largest font size (from `start` down) that fits `text` in one line, else in balanced lines."""
    size = start
    while size >= min_size:
        fnt = font(weight, size)
        if draw.textlength(text, font=fnt) <= width:
            return fnt, [text]
        lines = balanced(draw, text, fnt, max_lines)
        if all(draw.textlength(l, font=fnt) <= width for l in lines):
            return fnt, lines
        size -= 2
    fnt = font(weight, min_size)
    return fnt, wrap(draw, text, fnt, width)


def draw_lines(draw, lines, fnt, color, center_x, top, gap):
    y = top
    for line in lines:
        w = draw.textlength(line, font=fnt)
        draw.text((center_x - w / 2, y), line, font=fnt, fill=color)
        y += fnt.size + gap
    return y


def rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    big = Image.new("L", (size[0] * SS, size[1] * SS), 0)
    ImageDraw.Draw(big).rounded_rectangle((0, 0, big.width - 1, big.height - 1), radius * SS, fill=255)
    return big.resize(size, Image.LANCZOS)


def soft_bubbles(canvas: Image.Image, color: str) -> None:
    """A few big soft circles in a lighter tint: pastel, not flat."""
    w, h = canvas.size
    # Transparent WHITE (not black), so the blur doesn't darken the edges.
    layer = Image.new("RGBA", canvas.size, (255, 255, 255, 0))
    d = ImageDraw.Draw(layer)
    for cx, cy, r in ((0.08, 0.12, 0.34), (0.95, 0.55, 0.42), (0.15, 0.95, 0.30)):
        d.ellipse((cx * w - r * w, cy * h - r * w, cx * w + r * w, cy * h + r * w), fill=(255, 255, 255, 45))
    canvas.alpha_composite(layer.filter(ImageFilter.GaussianBlur(w * 0.02)))


def phone(raw: Image.Image, width: int, frame_color: str) -> Image.Image:
    """The raw screenshot inside a rounded phone frame (with a soft shadow), `width` px wide."""
    bezel = round(width * 0.028)
    screen_w = width - 2 * bezel
    screen_h = round(raw.height * screen_w / raw.width)
    height = screen_h + 2 * bezel
    outer_r = round(width * 0.12)
    pad = round(width * 0.08)  # room for the shadow

    out = Image.new("RGBA", (width + 2 * pad, height + 2 * pad), (0, 0, 0, 0))
    shadow = Image.new("RGBA", out.size, (46, 38, 64, 0))
    shadow.paste((46, 38, 64, 90), (pad, pad + round(width * 0.025)), rounded_mask((width, height), outer_r))
    out.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(width * 0.035)))

    body = Image.new("RGBA", (width, height), frame_color)
    out.paste(body, (pad, pad), rounded_mask((width, height), outer_r))
    screen = raw.convert("RGBA").resize((screen_w, screen_h), Image.LANCZOS)
    out.paste(screen, (pad + bezel, pad + bezel), rounded_mask((screen_w, screen_h), outer_r - bezel))
    return out


def screenshot(raw: Image.Image, size, bg, headline, sub, colors) -> Image.Image:
    w, h = size
    canvas = Image.new("RGBA", size, bg)
    soft_bubbles(canvas, bg)
    draw = ImageDraw.Draw(canvas)
    text_w = round(w * 0.84)
    top = round(h * 0.055)
    head_font, head_lines = fit_text(draw, headline, "800ExtraBold", round(w * 0.092), round(w * 0.06), text_w, 2)
    y = draw_lines(draw, head_lines, head_font, colors["text"], w / 2, top, round(head_font.size * 0.12))
    sub_font, sub_lines = fit_text(draw, sub, "600SemiBold", round(w * 0.045), round(w * 0.034), text_w, 2)
    y = draw_lines(draw, sub_lines, sub_font, colors["textMuted"], w / 2, y + round(h * 0.012), round(sub_font.size * 0.2))

    # Phone: 74% of the width, smaller if needed so it stays fully on the canvas.
    top_phone = y + round(h * 0.025)
    room = h - top_phone - round(h * 0.035)
    phone_w = min(round(w * 0.74), round(room * raw.width / raw.height))
    framed = phone(raw, phone_w, colors["text"])
    pad = (framed.width - phone_w) // 2  # the shadow margin phone() adds around the frame
    canvas.alpha_composite(framed, (round((w - framed.width) / 2), top_phone - pad))
    return canvas.convert("RGB")


def feature_graphic(lang: str, colors) -> Image.Image:
    """Google Play feature graphic: 1024 × 500, logo + name + tagline, no small text."""
    w, h = 1024, 500
    canvas = Image.new("RGBA", (w, h), colors["lavender"])
    mark = Image.open(STORE.parent / "brand" / "logo-mark.png").convert("RGBA")
    mark_h = 300
    mark = mark.resize((round(mark.width * mark_h / mark.height), mark_h), Image.LANCZOS)
    canvas.alpha_composite(mark, (90, (h - mark_h) // 2))
    draw = ImageDraw.Draw(canvas)
    x = 90 + mark.width + 60
    name = font("800ExtraBold", 120)
    draw.text((x, 120), "Studdle", font=name, fill=colors["text"])
    tagline = {"en": "See who's locked in.\nStudy together.", "fr": "Vois qui étudie sur le campus.\nVa rejoindre ta gang."}[lang]
    # Largest size (46 px max) at which every tagline line fits before the right margin.
    lines = tagline.split("\n")
    size = 46
    while size > 28 and max(draw.textlength(l, font=font("700Bold", size)) for l in lines) > w - x - 50:
        size -= 2
    tag = font("700Bold", size)
    for i, line in enumerate(lines):
        draw.text((x + 6, 270 + i * round(size * 1.26)), line, font=tag, fill=colors["primary"])
    return canvas.convert("RGB")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw-dir", type=Path, default=STORE / "raw")
    ap.add_argument("--out-dir", type=Path, default=STORE / "out")
    ap.add_argument("--only", choices=["screens", "feature"], default=None)
    args = ap.parse_args()
    colors = light_palette()

    if args.only != "screens":
        for lang in LANGS:
            feature_graphic(lang, colors).save(STORE / f"feature-graphic-{lang}.png", optimize=True)
        print("✔ feature graphics: assets/store/feature-graphic-{en,fr}.png")
    if args.only == "feature":
        return

    screens = json.loads((STORE / "screens.json").read_text())["screens"]
    missing, made = [], 0
    for s in screens:
        for lang in LANGS:
            raw_path = args.raw_dir / lang / s["raw"]
            if not raw_path.exists():
                raw_path = args.raw_dir / "en" / s["raw"]
            if not raw_path.exists():
                missing.append(f"{lang}/{s['raw']}")
                continue
            raw = Image.open(raw_path)
            for store, size in SIZES.items():
                out = args.out_dir / store / lang / f"{s['id']}.png"
                out.parent.mkdir(parents=True, exist_ok=True)
                screenshot(raw, size, colors[s["bg"]], s["headline"][lang], s["sub"][lang], colors).save(out, optimize=True)
                made += 1
    print(f"✔ {made} screenshots in {args.out_dir}")
    if missing:
        print("Missing raw screenshots (capture them, see docs/STORE_LISTING.md):\n  " + "\n  ".join(sorted(set(missing))))


if __name__ == "__main__":
    main()
