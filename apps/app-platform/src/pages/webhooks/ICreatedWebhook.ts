/** A subscription that was just created, until the user is done with its secret. */
export interface ICreatedWebhook {
  /** The id of the subscription. */
  readonly id: string;
  /** Its signing secret, which the platform answers only once. */
  readonly secret: string;
}
