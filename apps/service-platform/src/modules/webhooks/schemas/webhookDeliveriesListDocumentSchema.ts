import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { webhookDeliveriesSchema } from "./webhookDeliveriesSchema.ts";

/**
 * The OpenAPI component `WebhookDeliveriesListDocument`.
 */
export const webhookDeliveriesListDocumentSchema = z.object({
  data: z.array(webhookDeliveriesSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
