import { initPhoton, PhotonImage } from "@cf-wasm/photon/others";
import { attemptSync } from "@fundusstack/platform-sdk/core";
import { readFileSync } from "node:fs";
import { LOGO_CONVERTER } from "../constants/LOGO_CONVERTER.ts";
import { LOGO_LIMITS } from "../constants/LOGO_LIMITS.ts";
import type { ILogoAnswer } from "../interfaces/ILogoAnswer.ts";
import { logoBackgroundOf } from "./logoBackgroundOf.ts";
import { shrinkLogo } from "./shrinkLogo.ts";

/**
 * Draws an uploaded logo as a PNG that fits into `LOGO_BOX`; an image is
 * never enlarged. Nothing of the file itself is kept, no metadata either.
 * This file is the program of a child process that `runLogoConversion`
 * starts for one file: it reads the file from its input and writes `ready`
 * once the image library is loaded, then its answer.
 *
 * @param bytes - The bytes of the file.
 * @returns The logo, or why there is none.
 */
export function convertLogo(bytes: Uint8Array): ILogoAnswer {
  // The library panics on a broken file and when its memory is used up.
  const drawn = attemptSync(() => draw(bytes));
  return drawn.isOk ? drawn.value : { refusal: "image_unreadable" };
}

/** Decodes, shrinks and encodes the image. Throws what the library throws. */
function draw(bytes: Uint8Array): ILogoAnswer {
  const source = PhotonImage.new_from_byteslice(bytes);
  const [width, height] = [source.get_width(), source.get_height()];
  // The header the platform checked may have stated less than the file holds.
  if (width * height > LOGO_LIMITS.pixels) return { refusal: "image_dimensions_exceeded" };
  const decoded = source.get_raw_pixels();
  source.free();
  const logo = shrinkLogo({ width, height, pixels: decoded });
  const background = logoBackgroundOf(logo.pixels);
  if (background === undefined) return { refusal: "image_blank" };
  const png = new PhotonImage(logo.pixels, logo.width, logo.height).get_bytes();
  return { image: Buffer.from(png).toString("base64"), background };
}

/** Loads the image library, says so and answers for the file in the input of the process. */
function main(): void {
  const library = readFileSync(new URL("photon_rs_bg.wasm", import.meta.url));
  initPhoton.sync({ module: new WebAssembly.Module(library) });
  process.stdout.write(LOGO_CONVERTER.ready);
  process.stdout.write(JSON.stringify(convertLogo(readFileSync(0))));
}

main();
