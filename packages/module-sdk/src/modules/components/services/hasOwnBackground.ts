import { filledShareOf } from "./filledShareOf.ts";

/** The side in pixels of the square an image is measured in. */
const SIDE = 64;
/** The share an image fills from which it has a background: a circle fills 0.79, lettering far less. */
const BACKGROUND = 0.75;

/**
 * Whether an image brings its own background, as a photo or the icon of an
 * app does, also one with round corners or a circle.
 *
 * @param image The loaded image.
 * @returns `true` if it does; `false` also for one of another origin, which the browser does not let a page read.
 */
export function hasOwnBackground(image: HTMLImageElement): boolean {
  const canvas = document.createElement("canvas");
  canvas.width = SIDE;
  canvas.height = SIDE;
  const context = canvas.getContext("2d");
  if (context === null) return false;
  try {
    context.drawImage(image, 0, 0, SIDE, SIDE);
    return filledShareOf(context.getImageData(0, 0, SIDE, SIDE).data, SIDE) >= BACKGROUND;
  } catch {
    return false;
  }
}
