import { z } from "zod";
import { apiRouteSchema } from "./schemas/apiRouteSchema.ts";
import { commandSchema } from "./schemas/commandSchema.ts";
import { eventPrefixSchema } from "./schemas/eventPrefixSchema.ts";
import { eventTypeSchema } from "./schemas/eventTypeSchema.ts";
import { localizedTextSchema } from "./schemas/localizedTextSchema.ts";
import { navigationEntrySchema } from "./schemas/navigationEntrySchema.ts";
import { notificationSchema } from "./schemas/notificationSchema.ts";
import { oauthResourceSchema } from "./schemas/oauthResourceSchema.ts";
import { pathSchema } from "./schemas/pathSchema.ts";
import { permissionSchema } from "./schemas/permissionSchema.ts";
import { slotsSchema } from "./schemas/slotsSchema.ts";
import { slugSchema } from "./schemas/slugSchema.ts";
import { versionRangeSchema } from "./schemas/versionRangeSchema.ts";

/**
 * The members of a manifest, each checked on its own; unknown members are
 * rejected at every depth. The rules across members are added by
 * {@link manifestSchema}. The members marked deprecated belong to the
 * earlier format and are read until every product has moved.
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
            fields: z.ZodOptional<z.ZodArray<z.ZodString>>;
            link: z.ZodOptional<z.ZodString>;
          },
          z.core.$strict
        >
      >
    >;
    oauthResources: z.ZodDefault<z.ZodArray<z.ZodString>>;
    manifestVersion: z.ZodOptional<z.ZodLiteral<1>>;
    version: z.ZodOptional<z.ZodString>;
    eventPrefix: z.ZodOptional<z.ZodString>;
    module: z.ZodOptional<
      z.ZodObject<
        {
          entry: z.ZodString;
        },
        z.core.$strict
      >
    >;
    navigation: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            id: z.ZodString;
            label: z.ZodObject<
              {
                en: z.ZodString;
                de: z.ZodString;
              },
              z.core.$catchall<z.ZodString>
            >;
            path: z.ZodString;
            icon: z.ZodString;
            permission: z.ZodOptional<z.ZodString>;
            children: z.ZodOptional<
              z.ZodArray<
                z.ZodObject<
                  {
                    id: z.ZodString;
                    label: z.ZodObject<
                      {
                        en: z.ZodString;
                        de: z.ZodString;
                      },
                      z.core.$catchall<z.ZodString>
                    >;
                    path: z.ZodString;
                    icon: z.ZodString;
                    permission: z.ZodOptional<z.ZodString>;
                  },
                  z.core.$strict
                >
              >
            >;
          },
          z.core.$strict
        >
      >
    >;
    commands: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            id: z.ZodString;
            label: z.ZodObject<
              {
                en: z.ZodString;
                de: z.ZodString;
              },
              z.core.$catchall<z.ZodString>
            >;
            path: z.ZodString;
            action: z.ZodOptional<z.ZodString>;
            icon: z.ZodString;
            keywords: z.ZodOptional<
              z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >
            >;
            permission: z.ZodOptional<z.ZodString>;
          },
          z.core.$strict
        >
      >
    >;
    events: z.ZodDefault<z.ZodArray<z.ZodString>>;
    apiRoutes: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            pathPrefix: z.ZodString;
            methods: z.ZodOptional<
              z.ZodArray<
                z.ZodEnum<{
                  GET: "GET";
                  HEAD: "HEAD";
                  POST: "POST";
                  PUT: "PUT";
                  PATCH: "PATCH";
                  DELETE: "DELETE";
                  OPTIONS: "OPTIONS";
                }>
              >
            >;
            permission: z.ZodString;
          },
          z.core.$strict
        >
      >
    >;
    slots: z.ZodDefault<
      z.ZodObject<
        {
          offers: z.ZodDefault<
            z.ZodArray<
              z.ZodObject<
                {
                  id: z.ZodString;
                  description: z.ZodObject<
                    {
                      en: z.ZodString;
                      de: z.ZodString;
                    },
                    z.core.$catchall<z.ZodString>
                  >;
                },
                z.core.$strict
              >
            >
          >;
          fills: z.ZodDefault<
            z.ZodArray<
              z.ZodObject<
                {
                  slot: z.ZodString;
                  expose: z.ZodString;
                  targetVersion: z.ZodOptional<z.ZodString>;
                  label: z.ZodOptional<
                    z.ZodObject<
                      {
                        en: z.ZodString;
                        de: z.ZodString;
                      },
                      z.core.$catchall<z.ZodString>
                    >
                  >;
                  order: z.ZodOptional<z.ZodInt>;
                  permission: z.ZodOptional<z.ZodString>;
                },
                z.core.$strict
              >
            >
          >;
        },
        z.core.$strict
      >
    >;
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
  /** @deprecated `1`, of the earlier format. */
  manifestVersion: z.literal(1).optional(),
  /** @deprecated Version of the product release, without prerelease; part of the module's address. */
  version: z
    .string()
    .regex(/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u, "must be <major>.<minor>.<patch>.")
    .optional(),
  /** @deprecated Prefix of the product's event types (ADR G-0014); unique across products. */
  eventPrefix: eventPrefixSchema.optional(),
  /** @deprecated The remote: `entry` is the path of `mf-manifest.json` below `/module/<version>/`. */
  module: z
    .strictObject({
      entry: pathSchema.refine((path) => path.endsWith("/mf-manifest.json"), "must name mf-manifest.json."),
    })
    .optional(),
  /** @deprecated Sidebar entries, rendered before the remote loads. */
  navigation: z.array(navigationEntrySchema).default([]),
  /** @deprecated Entries of the host's command menu. */
  commands: z.array(commandSchema).default([]),
  /** @deprecated Event types the product emits. */
  events: z.array(eventTypeSchema).default([]),
  /** @deprecated Coarse permissions the proxy checks per path prefix below `/api/<slug>`. */
  apiRoutes: z.array(apiRouteSchema).default([]),
  /** @deprecated Plugin slots the product offers and fills (ADR G-0016 §7). */
  slots: slotsSchema.default({ offers: [], fills: [] }),
});
