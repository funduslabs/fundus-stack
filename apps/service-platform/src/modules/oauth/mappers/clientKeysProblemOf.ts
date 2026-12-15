import { isIP } from "node:net";
import { isForbiddenAddress } from "@fundusstack/events-server";
import type { ClientKeysProblemInput } from "../interfaces/ClientKeysProblemInput.ts";

/**
 * Why the keys of a `private_key_jwt` registration cannot be registered:
 * exactly one of `jwks` and `jwks_uri`; the URL is `https` without
 * credentials and no forbidden IP literal (host names are checked when the
 * keys are fetched).
 *
 * @param input - The registration and the rules for key URLs.
 * @returns The problem, or `undefined` when the keys can be registered.
 */
export function clientKeysProblemOf(input: ClientKeysProblemInput): string | undefined {
  const { jwks, jwks_uri: uri } = input.request;
  if ((jwks === undefined) === (uri === undefined))
    return "private_key_jwt needs exactly one of jwks and jwks_uri.";
  if (uri === undefined) return undefined;
  const url = new URL(uri);
  if (url.protocol !== "https:" && !(input.rules.allowHttp && url.protocol === "http:")) {
    return "jwks_uri must be an https URL.";
  }
  if (url.username !== "" || url.password !== "") return "jwks_uri must not contain credentials.";
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1");
  const allowed = input.rules.allowedPrivateAddresses;
  if (isIP(host) === 0 || !isForbiddenAddress({ address: host, allowed })) return undefined;
  return "jwks_uri must not name a private address.";
}
