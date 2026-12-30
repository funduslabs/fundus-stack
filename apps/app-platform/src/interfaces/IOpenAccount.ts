import type { IAccountArea } from "./IAccountArea.ts";

/** Opens an area of the user's account above the page, or closes the account. */
export interface IOpenAccount {
  /** Opens `area`; without it closes the account. */
  (area?: IAccountArea): void;
}
