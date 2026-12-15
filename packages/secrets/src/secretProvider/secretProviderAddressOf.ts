import { FundusError } from "@fundusstack/core";

/**
 * The URL of the provider's operation below its configured address. Plain
 * HTTP is allowed, as the provider is inside the installation; user info, a
 * query and a fragment are `invalid_config`, without repeating the address.
 */
export function secretProviderAddressOf(address: string): string {
  const url = URL.parse(address);
  if (
    url === null ||
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.username !== "" ||
    url.password !== "" ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    throw new FundusError(
      "invalid_config",
      "The address of the secret provider must be an http or https URL without user info, query or fragment.",
    );
  }
  return `${url.origin}${url.pathname.replace(/\/+$/u, "")}/secret-resolutions`;
}
