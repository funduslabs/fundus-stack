import type { z } from "zod";
import type { clientRegistrationResponseSchema } from "../schemas/clientRegistrationResponseSchema.ts";

/**
 * The OpenAPI component `ClientRegistrationResponse`, as its zod schema outputs it.
 */
export type IClientRegistrationResponse = z.infer<typeof clientRegistrationResponseSchema>;
