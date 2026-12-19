/**
 * How fresh the data of a SpiceDB read must be: `full`
 * for membership and tenant changes, `atLeastAsFresh` with the ZedToken
 * stored with a resource, `minimizeLatency` otherwise.
 */
export type IConsistency =
  | { readonly kind: "minimizeLatency" }
  | { readonly kind: "full" }
  | { readonly kind: "atLeastAsFresh"; readonly zedToken: string };
