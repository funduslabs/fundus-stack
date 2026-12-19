import { err, type IError, type IResult, ok } from "@fundusstack/core";

/**
 * The URL of the provider's operation below its configured address. Plain
 * HTTP is allowed, as the provider is inside the installation; user info, a
 * query and a fragment are `invalid_config`, without repeating the address.
 *
 * @param address - The configured base address of the secret provider.
 * @returns The URL of the secret-resolution operation, or `invalid_config`.
 */
export function secretProviderAddressOf(address: string): IResult<string, IError<"invalid_config">> {
  const url = URL.parse(address);
  if (
    url === null ||
    (url.protocol !== "http:" && url.protocol !== "https:") ||
    url.username !== "" ||
    url.password !== "" ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    return err({
      code: "invalid_config",
      detail:
        "The address of the secret provider must be an http or https URL without user info, query or fragment.",
    });
  }
  return ok(`${url.origin}${url.pathname.replace(/\/+$/u, "")}/secret-resolutions`);
}
