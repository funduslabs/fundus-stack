import { z } from "zod";
import { secretMetaSchema } from "../../../schemas/secretMetaSchema.ts";
import { webhookSubscriptionsDocumentSchema } from "./webhookSubscriptionsDocumentSchema.ts";

/**
 * Response 200 of `rotateSecretWebhookSubscription`.
 */
export const rotateSecretWebhookSubscriptionResponse200Schema = z.intersection(
  webhookSubscriptionsDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
