import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isInternalAddress } from "./isInternalAddress.ts";

/**
 * The checked URL of a secret source, without a trailing `/`: HTTPS, or HTTP
 * inside the cluster, never with user info, a query or a fragment. Anything
 * else is `invalid_config`, without repeating the URL.
 *
 * @param url - The URL the source is registered with.
 * @param isInternal - Whether a URL is inside the cluster; default `isInternalAddress`.
 * @returns The URL that the paths of the contract are appended to, or `invalid_config`.
 */
export function secretSourceUrlOf(
  url: string,
  isInternal: (url: URL) => boolean = isInternalAddress,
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
        "The URL of a secret source must be https, or http inside the cluster, without user info, query or fragment.",
    });
  }
  return ok(`${parsed.origin}${parsed.pathname.replace(/\/+$/u, "")}`);
}
