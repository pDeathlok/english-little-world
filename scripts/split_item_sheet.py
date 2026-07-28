from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


def main() -> None:
    parser = argparse.ArgumentParser(description="Split a 4x3 transparent item sheet into named PNG assets.")
    parser.add_argument("sheet", type=Path)
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("names", nargs=12)
    args = parser.parse_args()

    image = Image.open(args.sheet).convert("RGBA")
    args.output_dir.mkdir(parents=True, exist_ok=True)
    cell_width = image.width // 4
    cell_height = image.height // 3

    for index, name in enumerate(args.names):
        column = index % 4
        row = index // 4
        left = column * cell_width
        top = row * cell_height
        right = image.width if column == 3 else (column + 1) * cell_width
        bottom = image.height if row == 2 else (row + 1) * cell_height
        cell = image.crop((left, top, right, bottom))
        cell.save(args.output_dir / f"{name}.png", optimize=True)


if __name__ == "__main__":
    main()
