import type { IRemoveSecretArgs } from "./IRemoveSecretArgs.ts";

/** A secret of the fake secret source and its new value. */
export interface ISetSecretArgs extends IRemoveSecretArgs {
  /** The value. */
  readonly value: string;
}
