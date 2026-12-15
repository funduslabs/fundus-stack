import { z } from "zod";
import { publicJwkSchema } from "./publicJwkSchema.ts";

/**
 * The public keys of a client that authenticates with `private_key_jwt`,
 * the OpenAPI component `ClientJwks`.
 */
export const clientJwksSchema = z.object({
  keys: z.array(publicJwkSchema).min(1).max(10),
});
