/** The values of `x-fundus-protocol` of the OAuth and OpenID Connect protocols (policy 08 § 8.3 (2)). */
const OAUTH_PROTOCOLS: ReadonlySet<string> = new Set([
  "https://openid.net/specs/openid-connect-discovery-1_0.html",
  "https://www.rfc-editor.org/rfc/rfc8414",
  "https://www.rfc-editor.org/rfc/rfc9728",
  "https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/",
  "https://www.rfc-editor.org/rfc/rfc7591",
  "https://www.rfc-editor.org/rfc/rfc7009",
  "https://www.rfc-editor.org/rfc/rfc7517",
  "https://openid.net/specs/openid-connect-core-1_0.html",
]);

/**
 * The paths of the operations that issue, read, step up or end a session,
 * an MFA factor or a consent. A delegation is the consent of a user to a
 * service that acts for them outside a request (policy § 9.7 (2)).
 */
const SESSION_FACTOR_CONSENT_PATHS: readonly RegExp[] = [
  /^\/api\/platform\/v1\/auth\/sign-ins(?:\/|$)/u,
  /^\/api\/platform\/v1\/auth\/invitation-acceptances$/u,
  /^\/api\/platform\/v1\/auth\/sessions(?:\/|$)/u,
  /^\/api\/platform\/v1\/auth\/mfa-factors(?:\/|$)/u,
  /^\/api\/platform\/v1\/auth\/authorizations(?:\/|$)/u,
  /^\/api\/platform\/v1\/auth\/delegations(?:\/|$)/u,
  /^\/api\/platform\/v1\/organization\/users\/\{userId\}\/(?:sessions|mfa-factors|authorized-applications)(?:\/|$)/u,
];

/** The security schemes of a session cookie or an opaque token, which only the authorisation server reads. */
const SESSION_OR_OPAQUE_SCHEMES: readonly string[] = [
  "sessionCookie",
  "operatorSession",
  "bearerToken",
  "oauthAccessToken",
];

/** The parts of an operation that say how the gateway forwards its credential. */
export interface CredentialOfOperation {
  /** The protocol the operation implements instead of JSON:API. */
  "x-fundus-protocol"?: string;
  /** `forwarded` on an operation of the authorisation server. */
  "x-fundus-credential"?: string;
  /** The accepted credentials, as alternatives of security schemes. */
  security?: Record<string, unknown>[];
}

/**
 * The problems with `x-fundus-credential` of one operation (policy 09
 * § 9.5 (2)): an operation of the authorisation server, an endpoint of an
 * OAuth or OpenID Connect protocol or an operation that issues, reads, steps
 * up or ends a session, an MFA factor or a consent, must declare
 * `forwarded`, and no other operation may declare it or accept a session
 * cookie or an opaque token (§ 9.5 (3), (4)): it takes the gateway's JWT.
 */
export function findCredentialProblems(path: string, operation: CredentialOfOperation): string[] {
  const credential = operation["x-fundus-credential"];
  if (credential !== undefined && credential !== "forwarded") {
    return [`has the unknown x-fundus-credential ${credential}.`];
  }
  const protocol = operation["x-fundus-protocol"];
  const ofAuthorisationServer =
    (protocol !== undefined && OAUTH_PROTOCOLS.has(protocol)) ||
    SESSION_FACTOR_CONSENT_PATHS.some((pattern) => pattern.test(path));
  if (ofAuthorisationServer && credential === undefined) {
    return ["is an operation of the authorisation server without x-fundus-credential: forwarded."];
  }
  if (!ofAuthorisationServer && credential !== undefined) {
    return ["declares x-fundus-credential but is no operation of the authorisation server."];
  }
  const schemes = (operation.security ?? []).flatMap((alternative) => Object.keys(alternative));
  const read = SESSION_OR_OPAQUE_SCHEMES.filter((scheme) => schemes.includes(scheme));
  if (!ofAuthorisationServer && read.length > 0) {
    return [
      `accepts ${read.join(", ")} but is no operation of the authorisation server; it takes the JWT of the gateway.`,
    ];
  }
  return [];
}
