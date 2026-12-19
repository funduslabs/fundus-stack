import type { z } from "zod";
import type { gatewayRoutesCreateDocumentSchema } from "../schemas/gatewayRoutesCreateDocumentSchema.ts";

/**
 * What `POST /gateway-routes` asks for: the attributes of its document.
 */
export interface ICreateGatewayRouteArgs extends Readonly<
  z.infer<typeof gatewayRoutesCreateDocumentSchema>["data"]["attributes"]
> {}
