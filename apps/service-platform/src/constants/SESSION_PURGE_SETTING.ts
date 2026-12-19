/**
 * The PostgreSQL setting that marks a transaction of the session purge
 * worker, the only code that deletes expired sessions and sign-ins of every
 * tenant. Set with `SET LOCAL` semantics by `withSessionPurgeTransaction`.
 */
export const SESSION_PURGE_SETTING = "app.session_purge";
