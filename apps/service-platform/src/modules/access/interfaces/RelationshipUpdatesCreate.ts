import type { z } from "zod";
import type { relationshipUpdatesCreateDocumentSchema } from "../schemas/relationshipUpdatesCreateDocumentSchema.ts";

/**
 * The attributes of a `relationship-updates` document: the batch to apply.
 */
export type RelationshipUpdatesCreate = z.output<
  typeof relationshipUpdatesCreateDocumentSchema
>["data"]["attributes"];
