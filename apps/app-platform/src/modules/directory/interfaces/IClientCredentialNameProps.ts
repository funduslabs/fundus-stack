import type { ServiceAccountCredential } from "@fundusstack/platform-sdk";

/** Props of `ClientCredentialName`. */
export interface IClientCredentialNameProps {
  /** The credential. */
  readonly credential: ServiceAccountCredential;
}
