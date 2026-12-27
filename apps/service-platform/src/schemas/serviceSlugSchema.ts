import { WAY_OUT_AUDIENCE } from "@fundusstack/server-sdk/http";
import { isUuid } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import { isCustomerServiceSlug } from "../services/isCustomerServiceSlug.ts";

/** A slug: lower-case words joined by `-`. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/**
 * zod schema of the slug of a service of the installation that is no product:
 * a service of the operator address (`platform.operatorServices`) or the
 * service for demos (`platform.demos.service`). Never the platform's own, the
 * way out's, one of a customer service, or a UUID.
 */
export const serviceSlugSchema = z
  .string()
  .regex(SLUG_PATTERN)
  .refine((slug) => slug !== "platform", "The slug platform is the platform's own.")
  .refine((slug) => slug !== WAY_OUT_AUDIENCE, "The slug gateway is the way out of service-gateway.")
  .refine((slug) => !isCustomerServiceSlug(slug), "Slugs that start with x- are those of customer services.")
  .refine((slug) => !isUuid(slug), "The slug must not be a UUID.");
