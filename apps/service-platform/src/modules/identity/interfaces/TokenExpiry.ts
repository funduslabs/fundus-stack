import type { TokenRefusal } from "./TokenRefusal.ts";

/**
 * The expiry a new token gets, or why the requested one is refused.
 */
export type TokenExpiry = { readonly kind: "accepted"; readonly expiresAt: Date | null } | TokenRefusal;
