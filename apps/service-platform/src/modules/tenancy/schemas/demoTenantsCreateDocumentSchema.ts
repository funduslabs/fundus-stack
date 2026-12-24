import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";
import { demoPersonSchema } from "./demoPersonSchema.ts";

/**
 * The OpenAPI component `DemoTenantsCreateDocument`.
 */
export const demoTenantsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("demo-tenants"),
    attributes: z.object({
      name: z.string().min(1).max(120),
      /**
       * Short name of the demo, a DNS label; unique in the installation. The address is `<slug>.<demos.baseDomain>`, or `<slug>.<baseDomain>` without `platform.demos.baseDomain`.
       */
      slug: z.string().regex(new RegExp("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$", "u")),
      defaultLocale: z.enum(["en", "de"]).optional(),
      /**
       * When the demo ends, in the future.
       */
      expiresAt: timestampSchema,
      /**
       * The invented owner the demo is created with; its address must be at a domain reserved for examples (`example.com`, RFC 2606).
       *
       * Write-only: accepted in requests, never returned.
       */
      exampleOwner: demoPersonSchema,
    }),
  }),
});
