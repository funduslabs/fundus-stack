/** Input of `createSecretBinding`. */
export interface ICreateSecretBindingArgs {
  /** The reference of the secret, `secret://<folder>/<NAME>`. */
  readonly reference: string;
  /** The service account that will use it; the calling service when absent. */
  readonly consumer?: string | undefined;
  /** The object of the service that needs it. */
  readonly object?: string | undefined;
  /** The name under which the manifest of the service declares it. */
  readonly declaredName?: string | undefined;
}
