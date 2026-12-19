import type { z } from "zod";
import type { relationshipUpdatesCreateDocumentSchema } from "../schemas/relationshipUpdatesCreateDocumentSchema.ts";

/**
 * The attributes of a `relationship-updates` document: the batch to apply.
 */
export type IRelationshipUpdatesCreate = z.infer<
  typeof relationshipUpdatesCreateDocumentSchema
>["data"]["attributes"];
