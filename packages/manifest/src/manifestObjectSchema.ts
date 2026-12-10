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
 * The members of manifest version 1 (ADR G-0016 §6), each checked on its
 * own; unknown members are rejected at every depth. The rules across
 * members are added by {@link manifestSchema}.
 */
export const manifestObjectSchema = z.strictObject({
  /** `1`; a platform major that changes the schema raises it. */
  manifestVersion: z.literal(1),
  /** The product slug; must be the configured one. */
  id: slugSchema,
  /** Name shown to tenants. */
  name: localizedTextSchema(200),
  /** What the product does. */
  description: localizedTextSchema(1000).optional(),
  /** Version of the product release, without prerelease. */
  version: z
    .string()
    .regex(/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u, "must be <major>.<minor>.<patch>."),
  /** Platform versions the product works with: `<major>.x` or `^<major>.<minor>`. */
  requiredPlatformVersion: versionRangeSchema,
  /** Prefix of the product's event types (ADR G-0014); unique across products. */
  eventPrefix: eventPrefixSchema,
  /** The remote: `entry` is the path of `mf-manifest.json` below `/module/<version>/`. */
  module: z.strictObject({
    entry: pathSchema.refine((path) => path.endsWith("/mf-manifest.json"), "must name mf-manifest.json."),
  }),
  /** Sidebar entries, rendered before the remote loads. */
  navigation: z.array(navigationEntrySchema).default([]),
  /** Entries of the host's command menu, besides the navigation (which it lists anyway). */
  commands: z.array(commandSchema).default([]),
  /** Tenant-wide permissions besides `<namespace>.use`. */
  permissions: z.array(permissionSchema).default([]),
  /** SpiceDB schema fragment; every definition is named `<namespace>/…`. */
  schema: z.string().default(""),
  /** Event types the product emits, each `<eventPrefix>.<snake_resource>_<past_tense>`. */
  events: z.array(eventTypeSchema).default([]),
  /** Notifications the platform derives from the product's events (ADR G-0016 §6.2). */
  notifications: z.array(notificationSchema).default([]),
  /** Coarse permissions the proxy checks per path prefix below `/api/<slug>`. */
  apiRoutes: z.array(apiRouteSchema).default([]),
  /** Paths below `/api/<slug>` served as OAuth protected resources (ADR G-0012 §7.3). */
  oauthResources: z.array(oauthResourceSchema).default([]),
  /** Plugin slots the product offers and fills (ADR G-0016 §7). */
  slots: slotsSchema.default({ offers: [], fills: [] }),
});
