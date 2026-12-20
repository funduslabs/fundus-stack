import { SECRET_PROVIDER_AUDIENCE } from "@fundusstack/secrets";
import { WAY_OUT_AUDIENCE } from "@fundusstack/server";
import { isUuid } from "@fundusstack/core";
import { z } from "zod";
import { isCustomerServiceSlug } from "../services/isCustomerServiceSlug.ts";

/** A slug: lower-case words joined by `-`. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/**
 * zod schema of one service of the operator address in
 * `platform.operatorServices` of `fundus.config.yaml`: a service of the
 * installation, such as `service-operator`, that operators reach on the
 * operator address at `/api/<slug>/…`. `service-gateway` forwards such a
 * call with an operator JWT whose `aud` is the slug; no tenant reaches it.
 */
export const operatorServiceConfigSchema = z.object({
  /** Path segment on the operator address (`/api/<slug>/…`) and `aud` of the operator's JWT for the service. */
  slug: z
    .string()
    .regex(SLUG_PATTERN)
    .refine((slug) => slug !== "platform", "The slug platform is the platform's own.")
    .refine((slug) => slug !== WAY_OUT_AUDIENCE, "The slug gateway is the way out of service-gateway.")
    .refine((slug) => slug !== SECRET_PROVIDER_AUDIENCE, "The slug secret-provider is the secret provider's.")
    .refine(
      (slug) => !isCustomerServiceSlug(slug),
      "Slugs that start with x- are those of customer services.",
    )
    .refine((slug) => !isUuid(slug), "The slug must not be a UUID."),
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
