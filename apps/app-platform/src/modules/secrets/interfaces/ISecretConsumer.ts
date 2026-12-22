/** A service that uses a secret, as a refused deletion names it. */
export interface ISecretConsumer {
  /** Identifies the binding. */
  readonly id: string;
  /** The service account: the slug of a product, or the id of the account of a customer service. */
  readonly consumer: string;
  /** The reference of the secret it uses. */
  readonly reference: string;
  /** The object or the declared name it uses the secret for, if it names one. */
  readonly purpose: string | undefined;
}
