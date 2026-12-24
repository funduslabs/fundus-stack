import { z } from "zod";
import { serviceSlugSchema } from "./serviceSlugSchema.ts";
import { serviceUrlSchema } from "./serviceUrlSchema.ts";

/**
 * zod schema of one service of the operator address in
 * `platform.operatorServices` of `fundus.config.yaml`: a service of the
 * installation, such as `service-operator`, that operators reach on the
 * operator address at `/api/<slug>/…`. `service-gateway` forwards such a
 * call with an operator JWT whose `aud` is the slug; no tenant reaches it.
 */
export const operatorServiceConfigSchema = z.object({
  /** Path segment on the operator address (`/api/<slug>/…`) and `aud` of the operator's JWT for the service. */
  slug: serviceSlugSchema,
  /** Where the gateway sends the call. */
  url: serviceUrlSchema,
});
