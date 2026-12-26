import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";

/**
 * The origin a certificate authority is registered for, as the URL standard
 * serializes it (lower-case host, no port 443), which is how the gateway
 * compares it with the URL it calls. Anything but an `https` origin is `422`
 * `validation_failed`: another scheme, a user name, a password, a path, a
 * query or a fragment, or a host that is a forbidden IP address
 * (`tenantUrlHostProblemOf`).
 *
 * @param value - The value of the attribute `origin`, a URL.
 * @returns The origin, or why it cannot be used.
 */
export function addressOriginOf(value: string): IResult<string, IRequestError> {
  const url = new URL(value);
  const problem = originProblemOf(url);
  if (problem === undefined) return ok(url.origin);
  return err({
    code: "validation_failed",
    detail: problem,
    source: { pointer: "/data/attributes/origin" },
  });
}

/** What is wrong with the origin, or `undefined` when it is usable. */
function originProblemOf(url: URL): string | undefined {
  if (url.protocol !== "https:") return "The origin must be https.";
  if (url.href !== `${url.origin}/`) {
    return "The origin must have no user name, password, path, query or fragment.";
  }
  return tenantUrlHostProblemOf(url);
}
