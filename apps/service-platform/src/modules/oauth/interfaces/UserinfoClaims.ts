import type { z } from "zod";
import type { userinfoClaimsSchema } from "../schemas/userinfoClaimsSchema.ts";

/**
 * The OpenAPI component `UserinfoClaims`, as its zod schema outputs it.
 */
export type UserinfoClaims = z.output<typeof userinfoClaimsSchema>;
