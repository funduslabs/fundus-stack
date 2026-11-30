/**
 * The members of an OAuth form body that carry client authentication
 * (`client_secret_post`, or only `client_id` for public clients).
 */
export interface ClientSecretFields {
  /** The client id. */
  readonly client_id?: string | undefined;
  /** The client secret. */
  readonly client_secret?: string | undefined;
}
