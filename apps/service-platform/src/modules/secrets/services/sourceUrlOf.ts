import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isInternalAddress } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { isAllowedHost } from "../../../services/isAllowedHost.ts";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";
import type { ISourceTarget } from "../interfaces/ISourceTarget.ts";
import { isInternalSourceUrl } from "./isInternalSourceUrl.ts";

/**
 * The URL a source is stored with, without a trailing slash, if a tenant
 * may register it: `https`, with an allowed host, and never an address
 * inside the cluster but those the operator lists. The way out checks the
 * address again when the platform calls the source.
 *
 * @param input - The URL and whether the source asks for a client certificate.
 * @returns The URL, or `422` `validation_failed`.
 */
export function sourceUrlOf(input: ISourceTarget): IResult<string, IRequestError> {
  const url = new URL(input.url);
  const normalized = `${url.origin}${url.pathname.replace(/\/+$/u, "")}`;
  const problem = problemOf(url, input.isMtlsEnabled);
  if (problem === undefined || (isPlain(url) && isInternalSourceUrl(normalized))) return ok(normalized);
  return err({
    code: "validation_failed",
    detail: problem,
    source: { pointer: "/data/attributes/url" },
  });
}

/** What keeps a tenant from registering this URL. */
function problemOf(url: URL, isMtlsEnabled: boolean): string | undefined {
  const { allowedHosts, isHttpAllowed } = usePlatformConfig().secretSources;
  if (!isPlain(url)) return "The URL must have no user name, password, query or fragment.";
  const isPlainHttpAllowed = isHttpAllowed && !isMtlsEnabled && url.protocol === "http:";
  if (url.protocol !== "https:" && !isPlainHttpAllowed) return "The URL must be https.";
  if (isInternalAddress(url)) return "The installation does not allow this address inside its cluster.";
  if (allowedHosts !== undefined && !isAllowedHost(url.hostname, allowedHosts)) {
    return "The installation does not allow sources on this host.";
  }
  return tenantUrlHostProblemOf(url);
}

/** Whether the URL has no user name, password, query or fragment. */
function isPlain(url: URL): boolean {
  return url.username === "" && url.password === "" && url.search === "" && url.hash === "";
}
