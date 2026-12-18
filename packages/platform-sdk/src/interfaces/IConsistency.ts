/**
 * How fresh an authorisation read must be (ADR G-0012 §6.5), sent as
 * `Fundus-Consistency`: `full` for membership changes, `atLeastAsFresh`
 * with the ZedToken stored with a resource, `minimizeLatency` (the
 * default) otherwise.
 */
export type IConsistency =
  | { readonly kind: "minimizeLatency" }
  | { readonly kind: "full" }
  | { readonly kind: "atLeastAsFresh"; readonly zedToken: string };
