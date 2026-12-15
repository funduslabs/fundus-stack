import { isUuid } from "@fundusstack/core";
import { z } from "zod";
import { clientJwksSchema } from "../shared/clientKeys/index.ts";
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
 * (ADR G-0011 §3.4): its slug, the origin the proxy
 * forwards to and its manifest is read from, the secret or public keys of
 * its service account (policy § 9.7 (4)), the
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
        (slug) => !isUuid(slug),
        "The slug must not be a UUID: it is the id of the service's service account.",
      )
      .refine(
        (slug) => !isPlatformEventNamespace(slug.replaceAll("-", "_")),
        "The slug is the namespace of platform events.",
      ),
    /** Base URL of the product; its manifest is `<origin>/fundus-manifest.json`. */
    origin: z.url(),
    /**
     * Secret of the product's service account (`client_secret_basic`); a
     * reference such as `${env:NAME}`. Without a secret and without `jwks` the
     * product gets no JWT.
     */
    secret: z.string().min(1).optional(),
    /** The public keys of the product's service account (`private_key_jwt`), instead of or next to the secret. */
    jwks: clientJwksSchema.optional(),
    /** Removed: a product is enabled or not, without plans, trials or limits. */
    plans: z
      .never({ error: "plans are gone: a product is enabled or not for a tenant, without variants." })
      .optional(),
    /** Removed together with the plans. */
    defaultPlan: z.never({ error: "defaultPlan is gone together with the plans." }).optional(),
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
