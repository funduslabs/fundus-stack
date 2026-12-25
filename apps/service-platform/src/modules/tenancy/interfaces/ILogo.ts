import type { ILogoBackground } from "./ILogoBackground.ts";

/** A logo as the platform stores and shows it. */
export interface ILogo {
  /** The bytes of the PNG. */
  readonly image: Uint8Array;
  /** The background the logo can be seen on. */
  readonly background: ILogoBackground;
}
