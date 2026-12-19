import type { z } from "zod";
import type { getDeletionConfirmationPathSchema } from "../schemas/getDeletionConfirmationPathSchema.ts";
import type { getDeletionConfirmationQuerySchema } from "../schemas/getDeletionConfirmationQuerySchema.ts";

/** A request of `getDeletionConfirmation`. */
export interface IGetDeletionConfirmationRequest {
  /** The path parameters. */
  readonly path: z.infer<typeof getDeletionConfirmationPathSchema>;
  /** The query parameters. */
  readonly query: z.infer<typeof getDeletionConfirmationQuerySchema>;
}
