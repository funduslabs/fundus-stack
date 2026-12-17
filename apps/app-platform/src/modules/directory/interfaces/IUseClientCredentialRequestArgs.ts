import type { ServiceAccount } from "@fundusstack/platform-sdk";
import type { ICredentialKind } from "./ICredentialKind.ts";

/** What `useClientCredentialRequest` creates. */
export interface IUseClientCredentialRequestArgs {
  /** The account. */
  readonly serviceAccount: ServiceAccount;
  /** The kind of credential. */
  readonly kind: ICredentialKind;
  /** Runs once a public key is registered and confirmed in a toast. */
  readonly onRegistered: () => void;
}
