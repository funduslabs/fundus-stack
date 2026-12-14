import { z } from "zod";
import { nameSchema } from "./nameSchema.ts";
import { pathSchema } from "./pathSchema.ts";

/** A coarse permission the proxy checks for a path prefix (ADR G-0011 §6.6.4, G-0016 §6.1.8). */
export const apiRouteSchema: z.ZodObject<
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
> = z.strictObject({
  /** Path below `/api/<slug>`, e.g. `/admin`; matches it and everything below it. */
  pathPrefix: pathSchema.refine(
    (path) => path === "/" || !path.endsWith("/"),
    "must not end with / (it matches on segment boundaries).",
  ),
  /** Upper-case HTTP methods the rule applies to; absent: all. */
  methods: z
    .array(z.enum(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]))
    .min(1)
    .optional(),
  /** Name of a permission of the product, e.g. `manage`, or `use`. */
  permission: nameSchema,
});
