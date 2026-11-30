import type { CreatedToken } from "./CreatedToken.ts";
import type { TokenRefusal } from "./TokenRefusal.ts";

/**
 * The result of creating a token inside its transaction.
 */
export type TokenCreation = ({ readonly kind: "created" } & CreatedToken) | TokenRefusal;
