import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * A user that a first single sign-on creates (just-in-time provisioning), or
 * an owner of a demo that a service creates or hands over.
 */
export interface IProvisionUserArgs {
  /** The caller's tenant transaction. */
  readonly transaction: ITenantTransaction;
  /** The verified address, lower case. */
  readonly email: string;
  /** The name the identity provider gave, or the local part of the address. */
  readonly displayName: string;
  /** Who creates the user, the `actor` of the event; the user itself when absent. */
  readonly actor?: IActor;
  /** Whether the user is asked once if they want a tour: the person a demo is handed over to. */
  readonly isAskedForTour?: boolean;
}
