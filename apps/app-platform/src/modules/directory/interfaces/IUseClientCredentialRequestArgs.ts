import type { IServiceAccount } from "@fundusstack/platform-sdk";
import type { ICredentialKind } from "./ICredentialKind.ts";

/** What `useClientCredentialRequest` creates. */
export interface IUseClientCredentialRequestArgs {
  /** The account. */
  readonly serviceAccount: IServiceAccount;
  /** The kind of credential. */
  readonly kind: ICredentialKind;
  /** Runs once a public key is registered and confirmed in a toast. */
  readonly onRegistered: () => void;
}
