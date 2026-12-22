import { z } from "zod";
import { credentialMetaSchema } from "../../../schemas/credentialMetaSchema.ts";
import { webhookSubscriptionsDocumentSchema } from "./webhookSubscriptionsDocumentSchema.ts";

/**
 * Response 200 of `rotateSecretWebhookSubscription`.
 */
export const rotateSecretWebhookSubscriptionResponse200Schema = z.intersection(
  webhookSubscriptionsDocumentSchema,
  z.object({
    meta: credentialMetaSchema,
  }),
);
