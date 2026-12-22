import type { ISecretUri } from "@fundusstack/secrets/reference";

/** Props of `SecretDetail`. */
export interface ISecretUriProps {
  /** The reference of the secret. */
  readonly uri: ISecretUri;
}
