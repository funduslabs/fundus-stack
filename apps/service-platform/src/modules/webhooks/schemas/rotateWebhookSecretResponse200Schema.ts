import { z } from "zod";
import { secretMetaSchema } from "../../../shared/schemas/secretMetaSchema.ts";
import { webhookSubscriptionsDocumentSchema } from "./webhookSubscriptionsDocumentSchema.ts";

/**
 * Response 200 of `rotateWebhookSecret`.
 */
export const rotateWebhookSecretResponse200Schema = z.intersection(
  webhookSubscriptionsDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
