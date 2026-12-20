import { z } from "zod";
import { operatorServiceConfigSchema } from "./operatorServiceConfigSchema.ts";

/**
 * The services operators reach on the operator address besides the
 * platform, each at `/api/<slug>/…` with an operator JWT for its slug.
 */
export const operatorServicesConfigSchema = z
  .array(operatorServiceConfigSchema)
  .default([])
  .refine(
    (services) => new Set(services.map((service) => service.slug)).size === services.length,
    "Every operator service slug may appear once.",
  );
