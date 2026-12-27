import type { ISecretStatus } from "../../secretControls/interfaces/ISecretStatus.ts";

/** What the platform knows about the secret of a reference, as far as the user may see it. */
export interface ISecretLookup {
  /** What the reference resolves to for the user. */
  readonly status: ISecretStatus;
  /** The display name of the secret source of its folder; absent for the internal store. */
  readonly sourceLabel?: string;
}
