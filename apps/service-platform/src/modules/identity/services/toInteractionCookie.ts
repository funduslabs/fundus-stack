import { serializeCookie } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { INTERACTION_COOKIE_NAME } from "./INTERACTION_COOKIE_NAME.ts";

/**
 * The `Set-Cookie` that binds a sign-in to this browser; sent only to
 * `/api/platform/v1/auth`.
 *
 * @param _context - The request context, unused.
 * @param secret - The interaction secret of the sign-in, the cookie's value.
 * @returns The value of the `Set-Cookie` header.
 */
export function toInteractionCookie(_context: IRequestContext, secret: string): string {
  return serializeCookie({
    name: INTERACTION_COOKIE_NAME,
    value: secret,
    path: "/api/platform/v1/auth",
    sameSite: "Lax",
  });
}
