import type { z } from "zod";
import type { clientRegistrationRequestSchema } from "../schemas/clientRegistrationRequestSchema.ts";

/**
 * The OpenAPI component `ClientRegistrationRequest`, as its zod schema outputs it.
 */
export type IClientRegistrationRequest = z.infer<typeof clientRegistrationRequestSchema>;
