import type { z } from "zod";
import type { productManifestSchema } from "../productManifestSchema.ts";

/**
 * A product's manifest as the platform read and validated it.
 */
export type ProductManifest = z.output<typeof productManifestSchema>;
