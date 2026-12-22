import type { z } from "zod";
import type { secretSchema } from "../schemas/secretSchema.ts";

/**
 * A secret a service needs from the secret store of the tenant.
 */
export type IManifestSecret = z.infer<typeof secretSchema>;
