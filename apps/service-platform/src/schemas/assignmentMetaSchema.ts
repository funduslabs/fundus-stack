import { z } from "zod";
import { timestampSchema } from "./timestampSchema.ts";

/**
 * The OpenAPI component `AssignmentMeta`.
 */
export const assignmentMetaSchema = z.object({
  /**
   * Teams only (422 elsewhere): the assignment also applies to the members of every subteam, at any depth.
   *
   * @default false
   */
  shouldIncludeSubteams: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  assignedAt: timestampSchema.optional(),
});
