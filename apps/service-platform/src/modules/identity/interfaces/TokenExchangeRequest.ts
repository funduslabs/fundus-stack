import type { z } from "zod";
import type { tokenExchangeRequestSchema } from "../schemas/tokenExchangeRequestSchema.ts";

/**
 * The OpenAPI component `TokenExchangeRequest`, as its zod schema outputs it.
 */
export type TokenExchangeRequest = z.output<typeof tokenExchangeRequestSchema>;
