import type { z } from "zod";
import type { demoFeatureSchema } from "../schemas/demoFeatureSchema.ts";

/**
 * A feature of a product that is off in demos.
 */
export type IManifestDemoFeature = z.infer<typeof demoFeatureSchema>;
