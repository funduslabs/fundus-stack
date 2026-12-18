/**
 * The PostgreSQL setting that marks a transaction of the notification purge
 * worker, the only code that deletes expired notifications of every tenant.
 * Set with `SET LOCAL` semantics by `withNotificationPurgeTransaction`.
 */
export const notificationPurgeSetting = "app.notification_purge";
