import { PhotonImage, resize, SamplingFilter } from "@cf-wasm/photon/others";
import { LOGO_BOX } from "../constants/LOGO_BOX.ts";
import type { ILogoPixels } from "../interfaces/ILogoPixels.ts";

/**
 * Shrinks an image until it fits into `LOGO_BOX`; a small one stays as it is.
 * The colors are weighted with their opacity meanwhile, else the color of
 * invisible pixels would show as a rim around the logo.
 *
 * @param image - The decoded image.
 * @returns The image that fits.
 */
export function shrinkLogo(image: ILogoPixels): ILogoPixels {
  const scale = Math.min(LOGO_BOX.width / image.width, LOGO_BOX.height / image.height);
  if (scale >= 1) return image;
  const [width, height] = [image.width, image.height].map((side) => Math.max(1, Math.round(side * scale)));
  if (width === undefined || height === undefined) return image;
  const weighted = image.pixels.map((value, index) =>
    index % 4 === 3 ? value : Math.round((value * opacityAt(image.pixels, index)) / 255),
  );
  const source = new PhotonImage(weighted, image.width, image.height);
  const shrunk = resize(source, width, height, SamplingFilter.Lanczos3).get_raw_pixels();
  const pixels = shrunk.map((value, index) =>
    index % 4 === 3
      ? value
      : Math.min(255, Math.round((value * 255) / Math.max(1, opacityAt(shrunk, index)))),
  );
  return { width, height, pixels };
}

/** The opacity of the pixel that holds the byte at `index`. */
function opacityAt(pixels: Uint8Array, index: number): number {
  return pixels[index - (index % 4) + 3] ?? 0;
}
