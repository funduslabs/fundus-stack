/** One credential of one service account. */
export interface IServiceAccountCredentialReference {
  /** The service account that holds the credential. */
  readonly serviceAccountId: string;
  /** The credential. */
  readonly credentialId: string;
}
