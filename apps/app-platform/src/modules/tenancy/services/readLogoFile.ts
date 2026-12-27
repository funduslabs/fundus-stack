import { LOGO_FILE } from "../constants/LOGO_FILE.ts";
import type { IChosenLogo } from "../interfaces/IChosenLogo.ts";
import { drawSvg } from "./drawSvg.ts";
import { isLogoType } from "./isLogoType.ts";
import { readDataUrl } from "./readDataUrl.ts";

/**
 * Makes a file of the user's device ready to be uploaded as a logo: an SVG
 * becomes a PNG, every other file stays as it is, and the platform decides
 * about it.
 *
 * @param file The file.
 * @returns The image, or what is wrong with the file.
 */
export async function readLogoFile(file: File): Promise<IChosenLogo> {
  const isFromSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
  if (!isLogoType(file)) return { isFromSvg, problem: "logoWrongType" };
  if (file.size > LOGO_FILE.maxBytes) return { isFromSvg, problem: "logoTooLarge" };
  const read = await readDataUrl(file);
  const url = isFromSvg ? await drawSvg(read?.split(",")[1] ?? "") : read;
  return url === undefined ? { isFromSvg, problem: "logoUndrawable" } : { isFromSvg, url };
}
