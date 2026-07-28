from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


CANVAS_SIZE = 362
MAX_SUBJECT_SIZE = 286
ALPHA_THRESHOLD = 12


def normalize(path: Path) -> None:
    image = Image.open(path).convert("RGBA")
    alpha = image.getchannel("A").point(lambda value: 255 if value > ALPHA_THRESHOLD else 0)
    bounds = alpha.getbbox()
    if bounds is None:
        return

    subject = image.crop(bounds)
    scale = min(MAX_SUBJECT_SIZE / subject.width, MAX_SUBJECT_SIZE / subject.height)
    width = max(1, round(subject.width * scale))
    height = max(1, round(subject.height * scale))
    subject = subject.resize((width, height), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    left = (CANVAS_SIZE - width) // 2
    top = (CANVAS_SIZE - height) // 2
    canvas.alpha_composite(subject, (left, top))
    canvas.save(path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Center and size generated item assets consistently.")
    parser.add_argument("root", type=Path)
    args = parser.parse_args()

    paths = [args.root] if args.root.is_file() else sorted(args.root.rglob("*.png"))
    for path in paths:
        normalize(path)
    print(f"Normalized {len(paths)} item assets.")


if __name__ == "__main__":
    main()
