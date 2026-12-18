import type { ICreatedServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IClientCredentialInput } from "./IClientCredentialInput.ts";

/** The creation of a client credential and the secret once created. */
export interface IClientCredentialRequest {
  /** The created secret, kept only here, or `undefined`. */
  readonly created: ICreatedServiceAccountCredential | undefined;
  /** Whether the credential is being created. */
  readonly isPending: boolean;
  /** The platform's refusal, or `null`. */
  readonly error: Error | null;
  /** Creates the credential with a name and, for a key, the public key. */
  readonly issue: (input: IClientCredentialInput) => void;
  /** Drops the secret. */
  readonly clear: () => void;
}
