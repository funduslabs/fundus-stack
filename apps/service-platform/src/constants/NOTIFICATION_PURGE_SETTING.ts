/**
 * The PostgreSQL setting that marks a transaction of the notification purge
 * worker, the only code that deletes expired notifications of every tenant.
 * Set with `SET LOCAL` semantics by `withNotificationPurgeTransaction`.
 */
export const NOTIFICATION_PURGE_SETTING = "app.notification_purge";
