import type { z } from "zod";
import type { clientRegistrationRequestSchema } from "../schemas/clientRegistrationRequestSchema.ts";

/**
 * What `registerClientHandler` reads from the request.
 */
export interface RegisterClientRequest {
  /** The validated request body. */
  readonly body: z.output<typeof clientRegistrationRequestSchema>;
}
