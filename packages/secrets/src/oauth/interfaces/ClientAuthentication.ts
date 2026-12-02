/**
 * How a request authenticates the client: headers and form parameters to add.
 */
export interface ClientAuthentication {
  /** `Authorization: Basic …` for `client_secret_basic`. */
  readonly headers: Readonly<Record<string, string>>;
  /** `client_id` and, for `client_secret_post`, `client_secret`. */
  readonly parameters: Readonly<Record<string, string>>;
}
