import type { z } from "zod";
import type { userTokenResponseSchema } from "../schemas/userTokenResponseSchema.ts";

/**
 * The OpenAPI component `UserTokenResponse`, as its zod schema outputs it.
 */
export type IUserTokenResponse = z.infer<typeof userTokenResponseSchema>;
