import { attemptSync } from "@fundusstack/platform-sdk/core";
import { LOGO_FILE } from "../constants/LOGO_FILE.ts";

/**
 * Turns an SVG into a PNG in the browser, because the platform takes none.
 * The browser shows it as an image, in which no script runs and nothing
 * loads, and has the fonts for its text.
 *
 * @param base64 The bytes of the SVG in base64.
 * @returns The PNG as a data URL, or `undefined` when the browser cannot draw it.
 */
export function drawSvg(base64: string): Promise<string | undefined> {
  return new Promise((resolve) => {
    const image = new Image();
    image.addEventListener("load", () => {
      const drawn = attemptSync(() => pngOf(image));
      resolve(drawn.isOk ? drawn.value : undefined);
    });
    image.addEventListener("error", () => resolve(undefined));
    image.src = `data:image/svg+xml;base64,${base64}`;
  });
}

/** Draws a loaded image as large as fits; `undefined` for one without dimensions. */
function pngOf(image: HTMLImageElement): string | undefined {
  const { naturalWidth, naturalHeight } = image;
  const context = document.createElement("canvas").getContext("2d");
  if (context === null || naturalWidth === 0 || naturalHeight === 0) return undefined;
  const { canvas } = context;
  const scale = Math.min(LOGO_FILE.width / naturalWidth, LOGO_FILE.height / naturalHeight);
  canvas.width = Math.max(1, Math.round(naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(naturalHeight * scale));
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}
