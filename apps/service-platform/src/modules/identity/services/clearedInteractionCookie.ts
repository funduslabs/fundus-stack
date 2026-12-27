import { serializeCookie } from "@fundusstack/server-sdk/http";
import { INTERACTION_COOKIE_NAME } from "./INTERACTION_COOKIE_NAME.ts";

/**
 * The `Set-Cookie` that removes the interaction cookie once its single
 * sign-on is over.
 *
 * @returns The value of the `Set-Cookie` header.
 */
export function clearedInteractionCookie(): string {
  return serializeCookie({
    name: INTERACTION_COOKIE_NAME,
    value: "",
    path: "/api/platform/v1/auth",
    maxAgeMs: 0,
    sameSite: "Lax",
  });
}
