import { z } from "zod";
import { credentialMetaSchema } from "../../../schemas/credentialMetaSchema.ts";
import { webhookSubscriptionsDocumentSchema } from "./webhookSubscriptionsDocumentSchema.ts";

/**
 * Response 201 of `createWebhookSubscription`.
 */
export const createWebhookSubscriptionResponse201Schema = z.intersection(
  webhookSubscriptionsDocumentSchema,
  z.object({
    meta: credentialMetaSchema,
  }),
);
