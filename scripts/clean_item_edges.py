from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import label


def clean_edge_bleed(path: Path) -> bool:
    image = Image.open(path).convert("RGBA")
    pixels = np.array(image)
    components, _ = label(pixels[:, :, 3] > 12)
    sizes = np.bincount(components.ravel())
    if len(sizes) <= 1:
        return False

    main_component = int(np.argmax(sizes[1:]) + 1)
    edge_components = set(
        np.unique(
            np.concatenate(
                [
                    components[0, :],
                    components[-1, :],
                    components[:, 0],
                    components[:, -1],
                ]
            )
        )
    )
    edge_components.discard(0)
    edge_components.discard(main_component)
    if not edge_components:
        return False

    remove_mask = np.isin(components, list(edge_components))
    pixels[remove_mask] = 0
    Image.fromarray(pixels, "RGBA").save(path, optimize=True)
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Remove neighboring-cell fragments from split item sheets.")
    parser.add_argument("root", type=Path)
    args = parser.parse_args()

    cleaned = [path for path in args.root.rglob("*.png") if clean_edge_bleed(path)]
    print(f"Cleaned edge fragments from {len(cleaned)} item assets.")


if __name__ == "__main__":
    main()
