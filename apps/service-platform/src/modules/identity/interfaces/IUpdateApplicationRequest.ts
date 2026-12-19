import type { z } from "zod";
import type { updateApplicationPathSchema } from "../schemas/updateApplicationPathSchema.ts";
import type { updateApplicationHeadersSchema } from "../schemas/updateApplicationHeadersSchema.ts";
import type { applicationsUpdateDocumentSchema } from "../schemas/applicationsUpdateDocumentSchema.ts";

/**
 * What `updateApplicationHandler` reads from the request.
 */
export interface IUpdateApplicationRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof updateApplicationPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof updateApplicationHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof applicationsUpdateDocumentSchema>;
}
