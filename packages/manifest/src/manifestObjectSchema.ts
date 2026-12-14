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
export const manifestObjectSchema = z.strictObject({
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
