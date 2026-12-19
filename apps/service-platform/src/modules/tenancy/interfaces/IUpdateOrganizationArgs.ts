import type { z } from "zod";
import type { organizationsUpdateDocumentSchema } from "../schemas/organizationsUpdateDocumentSchema.ts";

/**
 * What `PATCH /organization` asks for.
 */
export interface IUpdateOrganizationArgs {
  /** The validated request document. */
  readonly document: z.infer<typeof organizationsUpdateDocumentSchema>;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
