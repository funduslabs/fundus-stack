import { serializeCookie } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { interactionCookieName } from "./interactionCookieName.ts";

/**
 * The `Set-Cookie` that binds a sign-in to this browser; sent only to
 * `/api/platform/v1/auth`.
 */
export function toInteractionCookie(_context: IRequestContext, secret: string): string {
  return serializeCookie({
    name: interactionCookieName,
    value: secret,
    path: "/api/platform/v1/auth",
    sameSite: "Lax",
  });
}
