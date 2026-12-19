import type { z } from "zod";
import type { tokenRequestBodySchema } from "../schemas/tokenRequestBodySchema.ts";

/**
 * The OpenAPI component `TokenRequestBody`, as its zod schema outputs it.
 */
export type ITokenRequestBody = z.infer<typeof tokenRequestBodySchema>;
