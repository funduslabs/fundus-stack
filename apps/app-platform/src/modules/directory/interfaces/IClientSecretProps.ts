import type { CreatedServiceAccountCredential } from "@fundusstack/platform-sdk";
import type { IClientCredentialIssue } from "./IClientCredentialIssue.ts";

/** Props of `ClientSecret`. */
export interface IClientSecretProps {
  /** The created secret. */
  readonly created: CreatedServiceAccountCredential;
  /** The form, with the field of the secret and how to close. */
  readonly issue: IClientCredentialIssue;
}
