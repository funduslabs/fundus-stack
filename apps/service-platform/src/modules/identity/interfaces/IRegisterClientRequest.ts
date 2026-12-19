import type { z } from "zod";
import type { clientRegistrationRequestSchema } from "../schemas/clientRegistrationRequestSchema.ts";

/**
 * What `registerClientHandler` reads from the request.
 */
export interface IRegisterClientRequest {
  /** The validated request body. */
  readonly body: z.infer<typeof clientRegistrationRequestSchema>;
}
