import type { z } from "zod";
import type { proxyRoutesCreateDocumentSchema } from "../schemas/proxyRoutesCreateDocumentSchema.ts";

/**
 * What `POST /proxy-routes` asks for: the attributes of its document.
 */
export interface ICreateProxyRouteArgs extends Readonly<
  z.infer<typeof proxyRoutesCreateDocumentSchema>["data"]["attributes"]
> {}
