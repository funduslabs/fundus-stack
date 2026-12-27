import { z } from "zod";
import { demoFeatureSchema } from "./demoFeatureSchema.ts";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { notificationSchema } from "./notificationSchema.ts";
import { oauthResourceSchema } from "./oauthResourceSchema.ts";
import { permissionSchema } from "./permissionSchema.ts";
import { secretSchema } from "./secretSchema.ts";
import { slugSchema } from "./slugSchema.ts";
import { versionRangeSchema } from "./versionRangeSchema.ts";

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
    websiteUrl: z.ZodOptional<z.ZodURL>;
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
    secrets: z.ZodDefault<z.ZodArray<typeof secretSchema>>;
    demoFeatures: z.ZodDefault<z.ZodReadonly<z.ZodArray<typeof demoFeatureSchema>>>;
  },
  z.core.$strict
> = z.strictObject({
  /** The product slug; must be the configured one. */
  slug: slugSchema,
  /** Name shown to tenants. */
  name: localizedTextSchema(200),
  /** What the product does. */
  description: localizedTextSchema(1000).optional(),
  /** The product's page on the public website, `https` only; the console links it. */
  websiteUrl: z
    .url({ protocol: /^https$/u })
    .max(2048)
    .optional(),
  /** Platform versions the product works with: `<major>.x` or `^<major>.<minor>`. */
  requiredPlatformVersion: versionRangeSchema,
  /** Tenant-wide permissions besides `<slug>.use`. */
  permissions: z.array(permissionSchema).default([]),
  /** SpiceDB schema fragment; every definition is named `<namespace>/…`. */
  schema: z.string().default(""),
  /** Which events are notifications, with their templates. */
  notifications: z.array(notificationSchema).default([]),
  /** Paths below `/api/<slug>` served as OAuth protected resources. */
  oauthResources: z.array(oauthResourceSchema).default([]),
  /** The secrets the service needs from the secret store of the tenant; an admin binds each one. */
  secrets: z.array(secretSchema).max(100).default([]),
  /** The features that are off in demos; the service refuses them there (`requireFeature`). */
  demoFeatures: z.array(demoFeatureSchema).max(100).readonly().default([]),
});
