import type { ICredentialKind } from "./ICredentialKind.ts";

/** What `credentialErrorsOf` places. */
export interface ICredentialErrorsOfArgs {
  /** The platform's refusal, or `null`. */
  readonly error: unknown;
  /** The kind of credential. */
  readonly kind: ICredentialKind;
  /** Whether the browser refused the key before sending it. */
  readonly isPublicKeyRefused: boolean;
}
