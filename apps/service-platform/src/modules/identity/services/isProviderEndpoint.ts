import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Whether a URL of an identity provider's discovery document may be used:
 * `https`, or `http` while `platform.oauth.identityProviders.isHttpAllowed`,
 * without user name or password.
 *
 * @param url - The endpoint as the discovery document names it.
 * @returns `true` when the platform may send a browser or a request there.
 */
export function isProviderEndpoint(url: string): boolean {
  const parsed = URL.parse(url);
  if (parsed === null || parsed.username !== "" || parsed.password !== "") return false;
  const { isHttpAllowed } = usePlatformConfig().oauth.identityProviders;
  return parsed.protocol === "https:" || (isHttpAllowed && parsed.protocol === "http:");
}
