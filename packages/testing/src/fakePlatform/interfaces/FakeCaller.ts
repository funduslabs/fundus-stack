import type { SubjectReference } from "@fundusstack/authz";

/**
 * Who calls the fake platform's API, from a verified bearer JWT: always
 * the product, as on the platform (ADR G-0012 §5), either with its
 * credential (`aud: platform`) or with the product JWT of a principal it
 * forwards (`aud: <slug>`), which also names that principal as subject.
 */
export interface FakeCaller {
  /** The tenant of the token. */
  readonly tenantId: string;
  /** How the product authenticated. */
  readonly credential: "productCredential" | "productJwt";
  /** The principal of a forwarded product JWT. */
  readonly subject?: SubjectReference;
}
