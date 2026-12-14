import type { z } from "zod";
import type { clientJwksSchema } from "../clientJwksSchema.ts";

/**
 * The public keys of a client, as registered or fetched.
 */
export type ClientJwks = z.infer<typeof clientJwksSchema>;
