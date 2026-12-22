/** A new binding of a secret (`secretBindings.create`); `object` or `declaredName`, not both. */
export interface ICreateSecretBindingArgs {
  /** The secret, `secret://<folder>/<NAME>`. */
  readonly reference: string;
  /** The object of the service that needs it, `<definition>:<id>`. */
  readonly object?: string;
  /** The name under which the manifest of the service declares it. */
  readonly declaredName?: string;
  /** The service account that will use it. A person names it; a service binds only to itself. */
  readonly consumer?: string;
}
