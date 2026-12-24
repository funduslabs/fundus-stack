/**
 * What the fake platform says about the demo mode of an organisation:
 * `inactive` for every tenant that is no demo, `active` for a demo, and
 * `unknown` when it answers `503` instead of saying it.
 */
export type IFakeDemoMode = "inactive" | "active" | "unknown";
