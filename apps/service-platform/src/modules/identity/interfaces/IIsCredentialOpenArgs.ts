import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";

/**
 * A principal whose credential is checked again, and when.
 */
export interface IIsCredentialOpenArgs {
  /** The principal as it authenticated. */
  readonly principal: IPrincipal;
  /** The time the credential must still be open at. */
  readonly at: Date;
}
