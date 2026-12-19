/**
 * The PostgreSQL setting that marks a transaction of the outbox dispatcher,
 * the only code that reads outbox messages of every tenant. Set with
 * `SET LOCAL` semantics by `withOutboxDispatcherTransaction`.
 */
export const OUTBOX_DISPATCHER_SETTING = "app.outbox_dispatcher";
