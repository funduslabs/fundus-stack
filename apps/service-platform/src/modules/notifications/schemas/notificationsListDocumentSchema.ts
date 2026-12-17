import { z } from "zod";
import { listLinksSchema } from "../../../schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../schemas/listMetaSchema.ts";
import { notificationsSchema } from "./notificationsSchema.ts";

/** The OpenAPI component `NotificationsListDocument`. */
export const notificationsListDocumentSchema = z.object({
  data: z.array(notificationsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
