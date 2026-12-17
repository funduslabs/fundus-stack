/**
 * The PostgreSQL setting that marks a transaction of the webhook delivery
 * worker, the only code that claims and purges webhook deliveries of every
 * tenant. Set with `SET LOCAL` semantics by `withWebhookWorkerTransaction`.
 */
export const webhookWorkerSetting = "app.webhook_worker";
