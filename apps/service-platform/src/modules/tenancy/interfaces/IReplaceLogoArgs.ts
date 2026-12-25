import type { ILogo } from "./ILogo.ts";

/** What becomes of the logo of a tenant. */
export interface IReplaceLogoArgs {
  /** The converted logo, or `undefined` to remove it. */
  readonly logo: ILogo | undefined;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
