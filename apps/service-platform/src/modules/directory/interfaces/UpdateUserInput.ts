import type { z } from "zod";
import type { usersUpdateDocumentSchema } from "../../../generated/schemas/usersUpdateDocumentSchema.ts";

/**
 * What `PATCH /organization/users/{id}` asks for.
 */
export interface UpdateUserInput {
  /** Id of the user of the path. */
  readonly userId: string;
  /** The validated request document. */
  readonly document: z.output<typeof usersUpdateDocumentSchema>;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
