import type { z } from "zod";
import type { listGatewayRoutesQuerySchema } from "../schemas/listGatewayRoutesQuerySchema.ts";

/**
 * The validated query parameters of `listGatewayRoutes`.
 */
export type IListGatewayRoutesQuery = z.infer<typeof listGatewayRoutesQuerySchema>;
