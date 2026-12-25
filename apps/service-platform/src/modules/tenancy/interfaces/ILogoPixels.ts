import type { ILogoSize } from "./ILogoSize.ts";

/** A decoded image. */
export interface ILogoPixels extends ILogoSize {
  /** Its pixels, four bytes each: red, green, blue and opacity. */
  readonly pixels: Uint8Array;
}
