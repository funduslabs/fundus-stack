/**
 * @file Public API of the trust module: the certificate authority of each
 * tenant, which signs the client certificates of the gateway for that
 * tenant (note "API gateway", section mTLS).
 */
export { createAuthorityOfCreatedTenant } from "./services/createAuthorityOfCreatedTenant.ts";
export { signTenantClientCertificate } from "./services/signTenantClientCertificate.ts";
