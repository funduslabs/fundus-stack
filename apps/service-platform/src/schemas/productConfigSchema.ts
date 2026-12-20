import { SECRET_PROVIDER_AUDIENCE } from "@fundusstack/secrets";
import { WAY_OUT_AUDIENCE } from "@fundusstack/server";
import { isUuid } from "@fundusstack/core";
import { z } from "zod";
import { clientJwksSchema } from "./clientJwksSchema.ts";
import { isCustomerServiceSlug } from "../services/isCustomerServiceSlug.ts";
import { isPlatformEventNamespace } from "../services/isPlatformEventNamespace.ts";

/** A product slug: lower-case words joined by `-`; `platform` is the platform's own. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/**
 * zod schema of one product in `platform.products` of `fundus.config.yaml`:
 * its slug, the origin the proxy
 * forwards to and its manifest is read from, the secret or public keys of
 * its service account (policy § 9.7 (4)), the
 * proxy's rate limits for it.
 */
export const productConfigSchema = z.object({
  /** The product slug: path segment of the proxy (`/api/<slug>/…`) and JWT audience. */
  slug: z
    .string()
    .regex(SLUG_PATTERN)
    .refine((slug) => slug !== "platform", "The slug platform is the platform's own.")
    .refine((slug) => slug !== WAY_OUT_AUDIENCE, "The slug gateway is the way out of service-gateway.")
    .refine((slug) => slug !== SECRET_PROVIDER_AUDIENCE, "The slug secret-provider is the secret provider's.")
    .refine(
      (slug) => !isCustomerServiceSlug(slug),
      "Slugs that start with x- are those of customer services.",
    )
    .refine(
      (slug) => !isUuid(slug),
      "The slug must not be a UUID: it is the id of the service's service account.",
    )
    .refine(
      (slug) => !isPlatformEventNamespace(slug.replaceAll("-", "_")),
      "The slug is the namespace of platform events.",
    ),
  /** Base URL of the product; its manifest is `<origin>/.well-known/fundus-manifest`. */
  origin: z.url(),
  /**
   * The product's module of the user interface (`Module federation.md`):
   * where its server is. The module proxy of `service-gateway` fetches the
   * module from there, and the module list holds the module while the
   * product is enabled for the tenant. A product without `module` has no
   * module in the list.
   */
  module: z
    .object({
      /** Base URL of the module's server, `https` (also `http` on a loopback name for development). */
      url: z.url(),
    })
    .optional(),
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
  /** Removed: `service-gateway` limits every request. */
  rateLimits: z
    .never({
      error:
        "products[].rateLimits is gone: service-gateway limits every request, set gateway.rateLimits.services.<slug>.",
    })
    .optional(),
  /** Removed: a service that receives events is an internal subscriber, whether or not it is a product. */
  webhooks: z
    .never({
      error:
        "products[].webhooks is gone: list the service under platform.internalSubscribers, which may be any service of the installation.",
    })
    .optional(),
});
