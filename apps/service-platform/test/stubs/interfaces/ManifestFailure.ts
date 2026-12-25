/**
 * How the stub product fails to serve a manifest: `503`, a manifest the
 * platform refuses, or the one of its version for an earlier or later
 * platform, as while both are raised.
 */
export type ManifestFailure = "unavailable" | "invalid" | "earlier" | "later";
