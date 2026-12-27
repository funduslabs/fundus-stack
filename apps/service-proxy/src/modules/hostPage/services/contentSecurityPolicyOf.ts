/**
 * The Content Security Policy of the host page (note "API gateway",
 * Responsibilities): scripts, styles, images, fonts and connections of the
 * tenant's origin only, no frames, no plugins. Style elements made at
 * runtime need the page's nonce; inline style attributes stay blocked. The
 * origin of each local module of the user is added where a module needs it,
 * with the WebSocket of its development server for `connect-src`.
 *
 * @param input - The nonce of the page and the origins of the user's local modules.
 * @returns The policy.
 */
export function contentSecurityPolicyOf(input: {
  readonly nonce: string;
  readonly localOrigins: readonly string[];
}): string {
  const local = input.localOrigins.map((origin) => ` ${origin}`).join("");
  const sockets = input.localOrigins.map((origin) => ` ${origin.replace(/^http/u, "ws")}`).join("");
  return [
    "default-src 'self'",
    `script-src 'self'${local}`,
    `style-src 'self' 'nonce-${input.nonce}'${local}`,
    `img-src 'self' data:${local}`,
    `font-src 'self'${local}`,
    `connect-src 'self'${local}${sockets}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
