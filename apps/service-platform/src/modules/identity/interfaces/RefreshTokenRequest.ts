import type { z } from "zod";
import type { refreshTokenRequestSchema } from "../schemas/refreshTokenRequestSchema.ts";

/**
 * The OpenAPI component `RefreshTokenRequest`, as its zod schema outputs it.
 */
export type RefreshTokenRequest = z.output<typeof refreshTokenRequestSchema>;
