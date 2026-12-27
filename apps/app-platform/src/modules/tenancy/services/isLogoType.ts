import { LOGO_FILE } from "../constants/LOGO_FILE.ts";

/**
 * Whether a file has one of the types offered as a logo, by its name: a
 * dropped file did not pass the filter of the file picker.
 *
 * @param file The file.
 * @returns `true` if its extension is offered.
 */
export function isLogoType(file: File): boolean {
  const name = file.name.toLowerCase();
  return LOGO_FILE.accept.split(",").some((extension) => name.endsWith(extension));
}
