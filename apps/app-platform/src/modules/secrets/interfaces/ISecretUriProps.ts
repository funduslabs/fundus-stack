import type { ISecretUri } from "@fundusstack/platform-sdk/secrets";

/** Props of `SecretDetail`. */
export interface ISecretUriProps {
  /** The reference of the secret. */
  readonly uri: ISecretUri;
}
