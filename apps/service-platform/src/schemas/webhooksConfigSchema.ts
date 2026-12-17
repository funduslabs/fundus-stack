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
    allowHttp: z.boolean().default(false),
    /**
     * Private, loopback and link-local addresses endpoints may still resolve to
     * (exact IP addresses). Every other such address is refused, at subscription
     * time for IP literals and at connection time for host names.
     */
    allowedPrivateAddresses: z.array(z.string().min(1)).default([]),
  })
  .prefault({});
