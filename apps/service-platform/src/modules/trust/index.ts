/**
 * @file Public API of the trust module: the certificate authority of each
 * tenant, which signs the client certificates of the gateway for that
 * tenant (note "API gateway", section mTLS), and the operation that shows
 * its certificate (never its key) to the organization (`readTenantAuthority`).
 */
export { createAuthorityOfCreatedTenant } from "./services/createAuthorityOfCreatedTenant.ts";
export { signTenantClientCertificate } from "./services/signTenantClientCertificate.ts";
export { getCertificateAuthorityHandler } from "./handlers/getCertificateAuthorityHandler.ts";
export { certificateAuthoritiesDocumentSchema } from "./schemas/certificateAuthoritiesDocumentSchema.ts";
export { getCertificateAuthorityQuerySchema } from "./schemas/getCertificateAuthorityQuerySchema.ts";
