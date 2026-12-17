import { z } from "zod";

/**
 * The name of the target of a gateway route: lower-case letters, digits and
 * hyphens, starting with a letter, at most 63 characters; the path segment
 * after `proxy/`.
 */
export const gatewayRouteTargetSchema = z.string().regex(/^[a-z][a-z0-9-]{0,62}$/u);
