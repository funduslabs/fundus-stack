import type { z } from "zod";
import type { organizationsUpdateDocumentSchema } from "../../../generated/schemas/organizationsUpdateDocumentSchema.ts";

/**
 * What `PATCH /organization` asks for.
 */
export interface UpdateOrganizationInput {
  /** The validated request document. */
  readonly document: z.output<typeof organizationsUpdateDocumentSchema>;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
