import { z } from "zod";

/**
 * An owner of a demo as the operations for demos receive it.
 *
 * The OpenAPI component `DemoPerson`.
 */
export const demoPersonSchema = z.object({
  email: z.email().max(254),
  displayName: z.string().min(1).max(120),
});
