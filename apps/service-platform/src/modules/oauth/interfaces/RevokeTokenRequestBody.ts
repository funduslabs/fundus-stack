import type { z } from "zod";
import type { revokeTokenRequestBodySchema } from "../schemas/revokeTokenRequestBodySchema.ts";

/**
 * The OpenAPI component `RevokeTokenRequestBody`, as its zod schema outputs it.
 */
export type RevokeTokenRequestBody = z.output<typeof revokeTokenRequestBodySchema>;
