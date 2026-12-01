import { z } from "zod";
import { organizationsSchema } from "./organizationsSchema.ts";

/**
 * A JSON:API document of the organization; the OpenAPI component
 * `OrganizationsDocument`.
 */
export const organizationsDocumentSchema = z.object({
  /** The organization. */
  data: organizationsSchema,
  /** Included resources; the organization has no relationships to include. */
  included: z.array(z.record(z.string(), z.unknown())).optional(),
});
