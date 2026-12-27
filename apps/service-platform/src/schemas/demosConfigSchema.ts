import { durationSchema } from "@fundusstack/server-sdk/config";
import { z } from "zod";
import { clientJwksSchema } from "./clientJwksSchema.ts";
import { hostAddressSchema } from "./hostAddressSchema.ts";
import { serviceSlugSchema } from "./serviceSlugSchema.ts";

/**
 * The demos of the installation (`platform.demos` of `fundus.config.yaml`):
 * tenants with an end date that a service creates, fills with example data,
 * hands over and deletes without an operator. Without `service` no service
 * can do any of it.
 */
export const demosConfigSchema = z
  .object({
    /**
     * The domain every demo is directly below: `acme` becomes
     * `acme.<demos.baseDomain>`. No other tenant gets an address there, and
     * `platform.reservedHosts` holds there too. Without it demos are
     * addressed like every tenant.
     */
    baseDomain: hostAddressSchema.optional(),
    /** The slugs of the products a demo has enabled from its creation. */
    products: z
      .array(z.string())
      .default([])
      .refine(
        (products) => new Set(products).size === products.length,
        "Every product may appear once in demos.products.",
      ),
    /**
     * Where people ask about a feature that is off in demos: a web page or a
     * `mailto:` address, which the user interface links in place of the
     * feature, and the page at the address of an ended demo. Without it there
     * is no link.
     */
    contactUrl: z.url({ protocol: /^(?:https?|mailto)$/u }).optional(),
    /**
     * Whether a click on the link to `contactUrl` in place of a feature is
     * reported as `platform.demo.contact_requested`, with the feature and
     * without the user. Off by default: whoever switches it on knows what the
     * clicks are used for.
     */
    shouldReportContact: z.boolean().default(false),
    /**
     * How long the service of the demos keeps the data of an ended demo,
     * counted from its mark for deletion: only for the date on the page at its
     * address. It starts, delays and allows no deletion. Without it the page
     * names no date.
     */
    keptAfterEnd: durationSchema.optional(),
    /**
     * The one service that manages the demos. It is no product: it
     * authenticates with `private_key_jwt` only, at the internal address only.
     */
    service: z
      .object({
        /** The id of its service account and the `sub` of its JWT. */
        slug: serviceSlugSchema,
        /** Its public keys; two at once while a key is replaced. */
        jwks: clientJwksSchema,
      })
      .optional(),
  })
  .prefault({});
