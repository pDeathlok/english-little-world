import type { SceneId } from "../types/content";

export function getItemImageSrc(sceneId: SceneId, itemId: string) {
  return `/items/generated/${sceneId}/${itemId}.webp`;
}
