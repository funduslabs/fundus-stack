import type { IFakeStoredSecret } from "./IFakeStoredSecret.ts";

/** An entry one level below a path of the fake secret source: a folder, or a secret. */
export interface IFakeSecretEntry {
  /** The name of the folder or secret. */
  readonly name: string;
  /** The secret; absent for a folder. */
  readonly secret?: IFakeStoredSecret;
}
