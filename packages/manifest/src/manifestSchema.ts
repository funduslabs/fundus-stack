import { z } from "zod";

/** A name inside a namespace: lower-case words joined by `_`. */
const NAME_PATTERN = /^[a-z][a-z0-9_]*$/u;

/**
 * A declared OAuth resource: path segments (RFC 3986 `pchar`, no `.` or
 * `..`) or a `{parameter}` that stands for one segment of unreserved
 * characters, e.g. `/mcp` or `/mcp/{virtualServer}`.
 */
const OAUTH_RESOURCE_PATTERN =
  /^(?:\/(?:\{[A-Za-z][A-Za-z0-9_]*\}|(?!\.\.?(?:\/|$))[A-Za-z0-9._~!$&'()*+,;=:@%-]+))+$/u;

/**
 * zod schema of `<origin>/fundus-manifest.json`, the part the platform
 * reads (ADR G-0011 §4.3): identity and version, the permissions besides
 * `<namespace>.use`, the SpiceDB schema fragment, the event types the
 * product publishes, coarse route permissions of the proxy and the paths
 * it serves as OAuth protected resources. Unknown members are ignored.
 */
export const manifestSchema = z.object({
  /** The product slug; must be the configured one. */
  id: z.string().min(1),
  /** Name shown to tenants. */
  name: z.string().min(1),
  /** What the product does. */
  description: z.string().default(""),
  /** Version of the product. */
  version: z.string().min(1),
  /** Major version of the platform the product needs, e.g. `1.x`; absent: any. */
  requiredPlatformVersion: z
    .string()
    .regex(/^\d+\.x$/u)
    .optional(),
  /** Permissions the product declares besides `<namespace>.use`. */
  permissions: z
    .array(
      z.object({
        /** Name inside the namespace, e.g. `edit` for `notes.edit`. */
        name: z
          .string()
          .regex(NAME_PATTERN)
          .refine((name) => name !== "use", "use is implicit."),
        /** Label shown to admins. */
        label: z.string().min(1),
        /** What the permission allows. */
        description: z.string().default(""),
      }),
    )
    .default([]),
  /** SpiceDB schema fragment; every definition is named `<namespace>/…`. */
  schema: z.string().default(""),
  /** Event types the product publishes with `POST /events`, each `<namespace>.…`. */
  events: z.array(z.string().min(1)).default([]),
  /** Coarse permissions the proxy checks per path prefix (ADR G-0011 §6.6.4). */
  routes: z
    .array(
      z.object({
        /** Path below the product, e.g. `/admin`; matches it and everything under it. */
        pathPrefix: z.string().startsWith("/"),
        /** Methods the rule applies to; absent: all. */
        methods: z.array(z.string().min(1)).optional(),
        /** Name of a permission of the product, e.g. `manage`, or `use`. */
        permission: z.string().regex(NAME_PATTERN),
      }),
    )
    .default([]),
  /**
   * Paths below the product served as OAuth protected resources (ADR
   * G-0012 §7.3); a `{parameter}` segment makes one resource per value.
   */
  oauthResources: z.array(z.string().regex(OAUTH_RESOURCE_PATTERN)).default([]),
});
