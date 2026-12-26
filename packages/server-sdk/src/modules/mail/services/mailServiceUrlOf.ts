import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

/**
 * The checked URL of a mail service, without a trailing `/`: HTTPS, or HTTP
 * inside the installation, never with user info, a query or a fragment.
 * Anything else is `invalid_config`, without repeating the URL.
 *
 * @param url - The URL of the configuration.
 * @param isInternal - Whether a URL is inside the installation.
 * @returns The URL that the paths of the contract are appended to, or `invalid_config`.
 */
export function mailServiceUrlOf(
  url: string,
  isInternal: (url: URL) => boolean,
): IResult<string, IError<"invalid_config">> {
  const parsed = URL.parse(url);
  if (
    parsed === null ||
    !(parsed.protocol === "https:" || (parsed.protocol === "http:" && isInternal(parsed))) ||
    parsed.username !== "" ||
    parsed.password !== "" ||
    parsed.search !== "" ||
    parsed.hash !== ""
  ) {
    return err({
      code: "invalid_config",
      detail:
        "The URL of the mail service must be https, or http inside the installation, without user info, query or fragment.",
    });
  }
  return ok(`${parsed.origin}${parsed.pathname.replace(/\/+$/u, "")}`);
}
