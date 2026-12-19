import type { IAuthorizationRedirectOfArgs } from "../interfaces/IAuthorizationRedirectOfArgs.ts";

/**
 * The authorization response (RFC 6749 §4.1.2): the application's
 * `redirect_uri` with the code or the error, `state` unchanged and the
 * issuer as `iss` (RFC 9207).
 *
 * @param issuer - The issuer of the host's tenant.
 * @param input - The `redirect_uri`, `state` and the parameters.
 * @returns The URL.
 */
export function authorizationRedirectOf(issuer: string, input: IAuthorizationRedirectOfArgs): string {
  const url = new URL(input.redirectUri);
  for (const [name, value] of Object.entries(input.parameters)) url.searchParams.set(name, value);
  if (input.state !== undefined && input.state !== null) url.searchParams.set("state", input.state);
  url.searchParams.set("iss", issuer);
  return url.toString();
}
