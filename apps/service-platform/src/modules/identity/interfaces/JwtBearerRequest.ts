import type { z } from "zod";
import type { jwtBearerRequestSchema } from "../schemas/jwtBearerRequestSchema.ts";

/**
 * The OpenAPI component `JwtBearerRequest`, as its zod schema outputs it.
 */
export type JwtBearerRequest = z.output<typeof jwtBearerRequestSchema>;
