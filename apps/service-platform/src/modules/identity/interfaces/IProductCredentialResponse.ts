import type { z } from "zod";
import type { productCredentialResponseSchema } from "../schemas/productCredentialResponseSchema.ts";

/**
 * The OpenAPI component `ProductCredentialResponse`, as its zod schema outputs it.
 */
export type IProductCredentialResponse = z.infer<typeof productCredentialResponseSchema>;
