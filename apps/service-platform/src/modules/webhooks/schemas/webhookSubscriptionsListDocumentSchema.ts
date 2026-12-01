import { z } from "zod";
import { listLinksSchema } from "../../../shared/schemas/listLinksSchema.ts";
import { listMetaSchema } from "../../../shared/schemas/listMetaSchema.ts";
import { webhookSubscriptionsSchema } from "./webhookSubscriptionsSchema.ts";

/**
 * The OpenAPI component `WebhookSubscriptionsListDocument`.
 */
export const webhookSubscriptionsListDocumentSchema = z.object({
  data: z.array(webhookSubscriptionsSchema),
  included: z.array(z.record(z.string(), z.unknown())).optional(),
  links: listLinksSchema.optional(),
  meta: listMetaSchema.optional(),
});
