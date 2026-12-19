/**
 * The PostgreSQL setting that marks a transaction of the manifest worker of
 * the customer services, the only code that claims the due services of
 * every tenant. Set with `SET LOCAL` semantics by
 * `withManifestWorkerTransaction`.
 */
export const MANIFEST_WORKER_SETTING = "app.manifest_worker";
