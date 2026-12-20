/**
 * Where an identity provider publishes its discovery document
 * (OpenID Connect Discovery 1.0 § 4): `<issuer>/.well-known/openid-configuration`.
 *
 * @param issuer - The configured issuer.
 * @returns The URL of the discovery document.
 */
export function discoveryUrlOf(issuer: string): string {
  return `${issuer.replace(/\/+$/u, "")}/.well-known/openid-configuration`;
}
