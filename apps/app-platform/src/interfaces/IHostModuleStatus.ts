/**
 * How far the host got with a module: `loading` until its configuration
 * arrived and passed the checks, `ready` after that, `unavailable` when it
 * did not arrive within the time limit or failed to load, `defective` when
 * it failed a check of the host.
 */
export type IHostModuleStatus = "loading" | "ready" | "unavailable" | "defective";
