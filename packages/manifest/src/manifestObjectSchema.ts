import { z } from "zod";
import { localizedTextSchema } from "./schemas/localizedTextSchema.ts";
import { notificationSchema } from "./schemas/notificationSchema.ts";
import { oauthResourceSchema } from "./schemas/oauthResourceSchema.ts";
import { permissionSchema } from "./schemas/permissionSchema.ts";
import { slugSchema } from "./schemas/slugSchema.ts";
import { versionRangeSchema } from "./schemas/versionRangeSchema.ts";

/**
 * The members of a manifest, each checked on its own; unknown members are
 * rejected at every depth. The rules across members are added by
 * {@link manifestSchema}.
 */
export const manifestObjectSchema: z.ZodObject<
  {
    slug: z.ZodString;
    name: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
    description: z.ZodOptional<
      z.ZodObject<
        {
          en: z.ZodString;
          de: z.ZodString;
        },
        z.core.$catchall<z.ZodString>
      >
    >;
    requiredPlatformVersion: z.ZodString;
    permissions: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            name: z.ZodString;
            title: z.ZodObject<
              {
                en: z.ZodString;
                de: z.ZodString;
              },
              z.core.$catchall<z.ZodString>
            >;
            description: z.ZodObject<
              {
                en: z.ZodString;
                de: z.ZodString;
              },
              z.core.$catchall<z.ZodString>
            >;
            isPeopleOnly: z.ZodDefault<z.ZodBoolean>;
          },
          z.core.$strict
        >
      >
    >;
    schema: z.ZodDefault<z.ZodString>;
    notifications: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            event: z.ZodString;
            title: z.ZodObject<
              {
                en: z.ZodString;
                de: z.ZodString;
              },
              z.core.$catchall<z.ZodString>
            >;
            body: z.ZodObject<
              {
                en: z.ZodString;
                de: z.ZodString;
              },
              z.core.$catchall<z.ZodString>
            >;
            link: z.ZodOptional<z.ZodString>;
          },
          z.core.$strict
        >
      >
    >;
    oauthResources: z.ZodDefault<z.ZodArray<z.ZodString>>;
  },
  z.core.$strict
> = z.strictObject({
  /** The product slug; must be the configured one. */
  slug: slugSchema,
  /** Name shown to tenants. */
  name: localizedTextSchema(200),
  /** What the product does. */
  description: localizedTextSchema(1000).optional(),
  /** Platform versions the product works with: `<major>.x` or `^<major>.<minor>`. */
  requiredPlatformVersion: versionRangeSchema,
  /** Tenant-wide permissions besides `<slug>.use`. */
  permissions: z.array(permissionSchema).default([]),
  /** SpiceDB schema fragment; every definition is named `<namespace>/…`. */
  schema: z.string().default(""),
  /** Which events are notifications, with their templates. */
  notifications: z.array(notificationSchema).default([]),
  /** Paths below `/api/<slug>` served as OAuth protected resources (ADR G-0012 §7.3). */
  oauthResources: z.array(oauthResourceSchema).default([]),
});
