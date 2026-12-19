import { z } from "zod";
import type { IGatewayRoute } from "../interfaces/IGatewayRoute.ts";

/** zod schema of a `gateway-routes` resource: its attributes with `id`. */
export const gatewayRouteSchema: z.ZodType<IGatewayRoute> = z.object({
  id: z.string(),
  service: z.string().exactOptional(),
  target: z.string().exactOptional(),
  url: z.string().exactOptional(),
  certificateAuthority: z.string().nullable().exactOptional(),
  isEnabled: z.boolean().exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
