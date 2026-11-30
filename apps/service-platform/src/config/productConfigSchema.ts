import { z } from "zod";

/** A product slug: lower-case words joined by `-`; `platform` is the platform's own. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/**
 * zod schema of one product in `platform.products` of `fundus.config.yaml`
 * (ADR G-0011 §3.4, ADR G-0012 §12.3): its slug, the origin the proxy
 * forwards to and its manifest is read from, the secret of its client
 * credentials grant (a reference such as `${env:NAME}`), its plans and the
 * proxy's rate limits for it.
 */
export const productConfigSchema = z
  .object({
    /** The product slug: path segment of the proxy (`/api/<slug>/…`) and JWT audience. */
    slug: z
      .string()
      .regex(SLUG_PATTERN)
      .refine((slug) => slug !== "platform", "The slug platform is the platform's own."),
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
  })
  .refine(
    (product) =>
      product.defaultPlan === undefined || product.plans.some((plan) => plan.id === product.defaultPlan),
    { message: "defaultPlan must be one of the plans.", path: ["defaultPlan"] },
  );
