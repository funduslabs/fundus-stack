import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * Why a single sign-on is refused, for the log only: the browser gets the
 * same redirect for every reason.
 *
 * @param reason - A fixed, short reason, never a token or a secret.
 * @returns The error that carries the reason.
 */
export function ssoRefusal(reason: string): IRequestError {
  return { code: "unauthenticated", detail: reason };
}
