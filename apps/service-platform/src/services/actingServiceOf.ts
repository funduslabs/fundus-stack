import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * The service that makes the request for the principal (`act` of its JWT,
 * policy § 9.7 (1)). What only a service itself may do is refused to one
 * that acts for it: the principal is then the caller, not the sender.
 *
 * @param context - The request context with its principal.
 * @returns The slug of the acting service, or `undefined` when the principal makes the request itself.
 */
export function actingServiceOf(context: IRequestContext): string | undefined {
  const credential = context.principal?.credential;
  return credential?.type === "productJwt" ? credential.product : undefined;
}
