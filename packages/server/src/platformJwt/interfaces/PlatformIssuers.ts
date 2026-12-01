/**
 * Which issuers a product accepts platform JWTs from, mirroring the
 * platform's `tenancy.mode` (ADR G-0011 §5.3, §6.2): in `single` mode the
 * one issuer is the origin of `baseUrl` (`https://fundus.example.com/`);
 * in `multi` mode `baseUrl` is the base host and every tenant issuer is a
 * subdomain of it with the same scheme and port
 * (`https://<tenant>.fundus.example.com/`).
 */
export interface PlatformIssuers {
  /** `single`: one tenant on `baseUrl`; `multi`: one subdomain of `baseUrl` per tenant. */
  readonly mode: "single" | "multi";
  /** Public URL of the installation (`single`) or of its base host (`multi`). */
  readonly baseUrl: string;
}
