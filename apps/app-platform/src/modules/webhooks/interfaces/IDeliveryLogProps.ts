/** Props of `DeliveryLog`. */
export interface IDeliveryLogProps {
  /** The subscription whose deliveries the log shows. */
  readonly subscriptionId: string;
  /** Whether the subscription is active; only an active one redelivers. */
  readonly isActive: boolean;
}
