import { z } from "zod";
import { secretMetaSchema } from "../../../shared/schemas/secretMetaSchema.ts";
import { webhookSubscriptionsDocumentSchema } from "./webhookSubscriptionsDocumentSchema.ts";

/**
 * Response 201 of `createWebhookSubscription`.
 */
export const createWebhookSubscriptionResponse201Schema = z.intersection(
  webhookSubscriptionsDocumentSchema,
  z.object({
    meta: secretMetaSchema,
  }),
);
