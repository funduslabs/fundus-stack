/**
 * The PostgreSQL setting that marks a transaction of the mail worker, the
 * only code that claims, reschedules and deletes the queued mails of every
 * tenant and of the operators. Set with `SET LOCAL` semantics by
 * `withMailWorkerTransaction`.
 */
export const MAIL_WORKER_SETTING = "app.mail_worker";
