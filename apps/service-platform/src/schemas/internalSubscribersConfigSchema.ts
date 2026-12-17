import { z } from "zod";
import { internalSubscriberConfigSchema } from "./internalSubscriberConfigSchema.ts";

/**
 * The services of the installation that react to events of others
 * (`Webhooks and realtime`): each gets the events of every tenant whose
 * type matches, signed Standard Webhooks. A subscriber may be any service,
 * whether or not it is a product.
 */
export const internalSubscribersConfigSchema = z
  .array(internalSubscriberConfigSchema)
  .default([])
  .refine(
    (subscribers) => new Set(subscribers.map((subscriber) => subscriber.name)).size === subscribers.length,
    "Every internal subscriber name may appear once.",
  );
