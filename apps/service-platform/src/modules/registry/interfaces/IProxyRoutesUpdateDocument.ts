import type { z } from "zod";
import type { proxyRoutesUpdateDocumentSchema } from "../schemas/proxyRoutesUpdateDocumentSchema.ts";

/**
 * The OpenAPI component `ProxyRoutesUpdateDocument`, as its zod schema outputs it.
 */
export type IProxyRoutesUpdateDocument = z.infer<typeof proxyRoutesUpdateDocumentSchema>;
