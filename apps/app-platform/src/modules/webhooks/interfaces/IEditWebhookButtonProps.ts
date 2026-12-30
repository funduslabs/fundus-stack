import type { IWebhookSubscriptionProps } from "./IWebhookSubscriptionProps.ts";

/** Props of `EditWebhookButton`. */
export interface IEditWebhookButtonProps extends IWebhookSubscriptionProps {
  /** Whether changes wait until the subscription was read again. */
  readonly isDisabled: boolean;
}
