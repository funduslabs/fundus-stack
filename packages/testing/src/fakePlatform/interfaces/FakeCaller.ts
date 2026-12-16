import type { SubjectReference } from "@fundusstack/authz";

/**
 * Who calls the fake platform's API, from a verified bearer JWT: always
 * the product, as on the platform (policy § 9.7), either with its JWT for
 * itself (`aud: platform`), with a JWT it exchanged for its caller
 * (`aud: platform`, `act` the product) or with the product JWT of a principal
 * it forwards (`aud: <slug>`); the last two also name that principal as
 * subject.
 */
export interface FakeCaller {
  /** The tenant of the token. */
  readonly tenantId: string;
  /** How the product authenticated. */
  readonly credential: "productCredential" | "exchangedJwt" | "productJwt";
  /** The principal of an exchanged or forwarded JWT. */
  readonly subject?: SubjectReference;
}
