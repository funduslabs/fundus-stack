import type { SubjectReference } from "@funduslabs/authz";

/**
 * Who calls the fake platform's API, from a verified bearer JWT: the
 * product with its credential (`aud: platform`), or a principal whose
 * product JWT the product forwards (`aud: <slug>`, ADR G-0012 §5.1).
 */
export type FakeCaller =
  | { readonly kind: "product"; readonly tenantId: string }
  | { readonly kind: "principal"; readonly tenantId: string; readonly subject: SubjectReference };
