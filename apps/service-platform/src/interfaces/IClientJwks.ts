import type { z } from "zod";
import type { clientJwksSchema } from "../schemas/clientJwksSchema.ts";

/**
 * The public keys of a client, as registered or fetched.
 */
export type IClientJwks = z.infer<typeof clientJwksSchema>;
