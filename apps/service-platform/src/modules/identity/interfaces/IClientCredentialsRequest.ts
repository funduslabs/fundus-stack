import type { z } from "zod";
import type { clientCredentialsRequestSchema } from "../schemas/clientCredentialsRequestSchema.ts";

/**
 * The OpenAPI component `ClientCredentialsRequest`, as its zod schema outputs it.
 */
export type IClientCredentialsRequest = z.infer<typeof clientCredentialsRequestSchema>;
