import type { z } from "zod";
import type { authorizationCodeRequestSchema } from "../schemas/authorizationCodeRequestSchema.ts";

/**
 * The OpenAPI component `AuthorizationCodeRequest`, as its zod schema outputs it.
 */
export type IAuthorizationCodeRequest = z.infer<typeof authorizationCodeRequestSchema>;
