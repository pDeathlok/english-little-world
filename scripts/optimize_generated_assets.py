from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ITEM_SOURCE = ROOT / "assets" / "generated-item-pngs"
ITEM_OUTPUT = ROOT / "public" / "items" / "generated"
PICTURE_BOOK_SOURCE = ROOT / "assets" / "generated-picture-book-pngs"
PICTURE_BOOK_OUTPUT = ROOT / "public" / "picture-books"
SCENE_ROOT = ROOT / "public" / "scenes"
LEGACY_SCENE_SOURCE = ROOT / "assets" / "runtime-source" / "scenes"
ICON_SOURCE = ROOT / "assets" / "runtime-source" / "icons" / "app-icon-source.png"
ICON_OUTPUT = ROOT / "public" / "icons"


def save_webp(source: Path, output: Path, quality: int) -> None:
    if (
        output.exists()
        and output.stat().st_size > 0
        and output.stat().st_mtime >= source.stat().st_mtime
    ):
        return
    output.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        converted = image.convert("RGBA" if "A" in image.getbands() else "RGB")
        converted.save(output, "WEBP", quality=quality, method=6)


def save_jpeg(source: Path, output: Path, quality: int) -> None:
    if (
        output.exists()
        and output.stat().st_size > 0
        and output.stat().st_mtime >= source.stat().st_mtime
    ):
        return
    output.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image.convert("RGB").save(
            output,
            "JPEG",
            quality=quality,
            optimize=True,
            progressive=True,
        )


def save_icon(size: int, name: str) -> None:
    with Image.open(ICON_SOURCE) as image:
        icon = image.convert("RGBA")
        icon.thumbnail((size, size), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (size, size), (255, 248, 231, 255))
        offset = ((size - icon.width) // 2, (size - icon.height) // 2)
        canvas.alpha_composite(icon, offset)
        canvas.convert("RGB").save(
            ICON_OUTPUT / name,
            "PNG",
            optimize=True,
            compress_level=9,
        )


def optimize_picture_books() -> None:
    for source in PICTURE_BOOK_SOURCE.rglob("*.png"):
        relative = source.relative_to(PICTURE_BOOK_SOURCE).with_suffix(".webp")
        save_webp(source, PICTURE_BOOK_OUTPUT / relative, quality=86)


def main(picture_books_only: bool = False) -> None:
    optimize_picture_books()
    if picture_books_only:
        return

    for source in ITEM_SOURCE.rglob("*.png"):
        relative = source.relative_to(ITEM_SOURCE).with_suffix(".webp")
        save_webp(source, ITEM_OUTPUT / relative, quality=88)

    for source in SCENE_ROOT.glob("*/background-v2.png"):
        save_webp(source, source.with_suffix(".webp"), quality=84)

    for source in LEGACY_SCENE_SOURCE.glob("*/background.png"):
        relative = source.relative_to(LEGACY_SCENE_SOURCE).with_suffix(".jpg")
        save_jpeg(source, SCENE_ROOT / relative, quality=82)

    if ICON_SOURCE.exists():
        save_icon(512, "icon-512.png")
        save_icon(192, "icon-192.png")
        save_icon(180, "apple-touch-icon.png")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--picture-books-only",
        action="store_true",
        help="Only optimize generated picture-book illustrations.",
    )
    args = parser.parse_args()
    main(picture_books_only=args.picture_books_only)
