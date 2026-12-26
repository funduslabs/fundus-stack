import { isIP } from "node:net";
import { isForbiddenAddress } from "@fundusstack/server-sdk/webhooks";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";
import type { IClientKeysProblemOfArgs } from "../interfaces/IClientKeysProblemOfArgs.ts";

/**
 * Why the keys of a `private_key_jwt` registration cannot be registered:
 * exactly one of `jwks` and `jwks_uri`; the URL is `https` without
 * credentials and no IP literal the way out would refuse for it: loopback,
 * link-local and metadata addresses, and private ones unless
 * `canReachPrivateNetworks` (host names are checked when the keys are fetched).
 *
 * @param input - The registration and the rules for key URLs.
 * @returns The problem, or `undefined` when the keys can be registered.
 */
export function clientKeysProblemOf(input: IClientKeysProblemOfArgs): string | undefined {
  const { jwks, jwks_uri: uri } = input.request;
  if ((jwks === undefined) === (uri === undefined))
    return "private_key_jwt needs exactly one of jwks and jwks_uri.";
  if (uri === undefined) return undefined;
  const url = new URL(uri);
  const problem = urlProblemOf(input, url);
  if (problem !== undefined) return problem;
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1");
  if (isIP(host) === 0) return undefined;
  if (tenantUrlHostProblemOf(url) !== undefined) {
    return "jwks_uri must not name a loopback, link-local or metadata address.";
  }
  if (input.rules.canReachPrivateNetworks || !isForbiddenAddress({ address: host, allowed: [] }))
    return undefined;
  return "jwks_uri must not name a private address.";
}

/** Why the scheme or the credentials of `jwks_uri` are refused; `undefined` when they are not. */
function urlProblemOf(input: IClientKeysProblemOfArgs, url: URL): string | undefined {
  if (url.protocol !== "https:" && !(input.rules.isHttpAllowed && url.protocol === "http:")) {
    return "jwks_uri must be an https URL.";
  }
  if (url.username !== "" || url.password !== "") return "jwks_uri must not contain credentials.";
  return undefined;
}
