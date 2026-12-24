import { z } from "zod";
import { serviceSlugSchema } from "./serviceSlugSchema.ts";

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
  /**
   * Where the gateway sends the call: `http` or `https`, without user info,
   * query or fragment. The path below `/api/<slug>` is appended to it, as to
   * the `origin` of a product.
   */
  url: z.url({ protocol: /^https?$/u }).refine((url) => {
    const parsed = URL.parse(url);
    return (
      parsed !== null &&
      parsed.username === "" &&
      parsed.password === "" &&
      parsed.search === "" &&
      parsed.hash === ""
    );
  }, "The URL must not carry user info, a query or a fragment."),
});
