import type { z } from "zod";
import type { authorizationStateSchema } from "../schemas/authorizationStateSchema.ts";

/**
 * What the encrypted `state` holds (`authorizationStateSchema`). Tenant and principal are not in it; they are its
 * associated data.
 */
export type IAuthorizationStatePayload = z.infer<typeof authorizationStateSchema>;
