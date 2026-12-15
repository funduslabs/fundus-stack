import { FundusError } from "@fundusstack/core";

/**
 * The origin a module's requests go to: the origin of `platformUrl`, which
 * in a browser must be the origin of the page itself, so the session's
 * `fetch` is never handed a request for another site.
 */
export function moduleOrigin(platformUrl: string): string {
  const origin = new URL(platformUrl, globalThis.location?.href).origin;
  const page = globalThis.location?.origin;
  if (page !== undefined && origin !== page) {
    throw new FundusError("forbidden", `A module on ${page} reaches only its own origin, not ${origin}.`);
  }
  return origin;
}
