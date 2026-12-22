/** The row a ciphertext of a secret belongs to; the associated data of its encryption. */
export interface ISecretPlace {
  /** The tenant. */
  readonly tenantId: string;
  /** The folder. */
  readonly folderId: string;
  /** The secret. */
  readonly secretId: string;
}
