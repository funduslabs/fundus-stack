import { z } from "zod";
import { eventTypePattern } from "./eventTypePattern.ts";
import { isPlatformEventNamespace } from "./isPlatformEventNamespace.ts";

/** A product slug: lower-case words joined by `-`; `platform` is the platform's own. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/** A Standard Webhooks signing secret, `whsec_` and the base64 of the key. */
const WEBHOOK_SECRET_PATTERN = /^whsec_[A-Za-z0-9+/]+={0,2}$/u;

/** Fewest bytes of a subscriber's signing key. */
const MIN_SECRET_BYTES = 24;

/**
 * zod schema of one product in `platform.products` of `fundus.config.yaml`
 * (ADR G-0011 §3.4, ADR G-0012 §12.3): its slug, the origin the proxy
 * forwards to and its manifest is read from, the secret of its client
 * credentials grant (a reference such as `${env:NAME}`), its plans, the
 * proxy's rate limits for it and its webhook subscribers.
 */
export const productConfigSchema = z
  .object({
    /** The product slug: path segment of the proxy (`/api/<slug>/…`) and JWT audience. */
    slug: z
      .string()
      .regex(SLUG_PATTERN)
      .refine((slug) => slug !== "platform", "The slug platform is the platform's own.")
      .refine(
        (slug) => !isPlatformEventNamespace(slug.replaceAll("-", "_")),
        "The slug is the namespace of platform events.",
      ),
    /** Base URL of the product; its manifest is `<origin>/fundus-manifest.json`. */
    origin: z.url(),
    /** Secret of the product's client credentials grant; without it the product gets no credential. */
    secret: z.string().min(1).optional(),
    /** The plans tenants choose from; configuration data, no prices (ADR G-0004). */
    plans: z
      .array(
        z.object({
          /** Plan id, e.g. `team`. */
          id: z.string().min(1),
          /** Name shown to tenants. */
          name: z.string().min(1),
          /** Days of the first trial; absent or null: no trial. */
          trialDays: z.number().int().positive().nullable().default(null),
          /** Reported limits: `seats` and product-specific keys. */
          limits: z
            .record(z.string(), z.union([z.number().int(), z.string(), z.boolean(), z.null()]))
            .default({}),
        }),
      )
      .min(1),
    /** Plan of an acquisition that names none; the first plan when absent. */
    defaultPlan: z.string().min(1).optional(),
    /** Requests the proxy forwards to the product per window (`durations.rateLimitWindow`). */
    rateLimits: z
      .object({
        /** Per tenant. */
        perTenant: z.number().int().positive().default(6000),
        /** Per credential (session or token). */
        perCredential: z.number().int().positive().default(600),
      })
      .prefault({}),
    /**
     * Webhook subscribers of the product (ADR G-0011 §8.3): endpoints on its
     * origin the platform delivers its events to, signed Standard Webhooks.
     */
    webhooks: z
      .array(
        z.object({
          /** Endpoint the deliveries are posted to: `http` or `https` on the product's origin, without user info or fragment. */
          url: z
            .url({ protocol: /^https?$/u })
            .refine((url) => {
              const parsed = URL.parse(url);
              return (
                parsed !== null && parsed.username === "" && parsed.password === "" && parsed.hash === ""
              );
            }, "The URL must not carry user info or a fragment.")
            .transform((url) => new URL(url).href),
          /** Event types, `<namespace>.*` or `*` for all. */
          eventTypes: z.array(z.string().regex(eventTypePattern)).min(1),
          /** Signing secret, `whsec_<base64>` of at least 24 bytes; a reference such as `${env:NAME}`. */
          secret: z
            .string()
            .regex(WEBHOOK_SECRET_PATTERN, "Must be whsec_ and base64.")
            .refine(
              (secret) => Buffer.from(secret.slice("whsec_".length), "base64").length >= MIN_SECRET_BYTES,
              `Must hold at least ${MIN_SECRET_BYTES} bytes.`,
            ),
        }),
      )
      .default([])
      .refine(
        (webhooks) => new Set(webhooks.map((webhook) => webhook.url)).size === webhooks.length,
        "Every webhook URL may appear once.",
      ),
  })
  .refine(
    (product) =>
      product.defaultPlan === undefined || product.plans.some((plan) => plan.id === product.defaultPlan),
    { message: "defaultPlan must be one of the plans.", path: ["defaultPlan"] },
  )
  .superRefine((product, refinement) => {
    if (!URL.canParse(product.origin)) return;
    const origin = new URL(product.origin).origin;
    product.webhooks.forEach((webhook, index) => {
      if (URL.parse(webhook.url)?.origin === origin) return;
      refinement.addIssue({
        code: "custom",
        message: "The webhook URL must be on the product's origin.",
        path: ["webhooks", index, "url"],
      });
    });
  });
