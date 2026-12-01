import type { z } from "zod";
import type { openIdConfigurationSchema } from "../schemas/openIdConfigurationSchema.ts";

/**
 * The OpenAPI component `OpenIdConfiguration`, as its zod schema outputs it.
 */
export type OpenIdConfiguration = z.output<typeof openIdConfigurationSchema>;
