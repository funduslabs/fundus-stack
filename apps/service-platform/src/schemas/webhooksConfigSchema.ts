import { z } from "zod";

/** Tenant webhooks (ADR G-0012 §9.4). */
export const webhooksConfigSchema = z
  .object({
    /** Removed: the signing secrets are encrypted with the data keys of `keyManagement`. */
    encryptionKeys: z
      .never({ error: "platform.webhooks.encryptionKeys is gone: set platform.keyManagement." })
      .optional(),
    /** Attempts of one delivery before it is `dead`; retries wait `durations.webhookRetry`, doubled each time. */
    maxAttempts: z.number().int().positive().default(8),
    /** Failed attempts in a row after which a subscription disables itself (`consecutive_failures`). */
    disableAfterFailures: z.number().int().positive().default(50),
    /** Deliveries one replica attempts at the same time. */
    concurrency: z.number().int().positive().default(10),
    /** Whether endpoints may use plain `http`; off, only `https` URLs are accepted. */
    isHttpAllowed: z.boolean().default(false),
    /** Renamed to `isHttpAllowed`. */
    allowHttp: z
      .never({ error: "platform.webhooks.allowHttp is renamed: set platform.webhooks.isHttpAllowed." })
      .optional(),
    /** Removed: deliveries leave through the way out of the gateway, which decides what endpoints reach (`gateway.wayOut`). */
    allowedPrivateAddresses: z
      .never({
        error:
          "platform.webhooks.allowedPrivateAddresses is gone: the way out of the gateway decides what endpoints reach (gateway.wayOut).",
      })
      .optional(),
  })
  .prefault({});
