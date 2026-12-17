import type { IClientCredentialIssue } from "./IClientCredentialIssue.ts";

/** Props of `PublicKeyField`. */
export interface IPublicKeyFieldProps {
  /** The form. */
  readonly issue: IClientCredentialIssue;
  /** Whether the key is no public RSA or EC key, or the platform cannot use it. */
  readonly isRefused: boolean;
}
