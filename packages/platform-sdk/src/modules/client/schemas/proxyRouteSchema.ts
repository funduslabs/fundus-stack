import { z } from "zod";
import type { IProxyRoute } from "../interfaces/IProxyRoute.ts";

/** zod schema of a `proxy-routes` resource: its attributes with `id`. */
export const proxyRouteSchema: z.ZodType<IProxyRoute> = z.object({
  id: z.string(),
  service: z.string().exactOptional(),
  target: z.string().exactOptional(),
  url: z.string().exactOptional(),
  certificateAuthority: z.string().nullable().exactOptional(),
  isEnabled: z.boolean().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
