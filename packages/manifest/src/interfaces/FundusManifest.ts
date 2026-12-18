import type { z } from "zod";
import type { manifestSchema } from "../schemas/manifestSchema.ts";

/**
 * A product's manifest after validation, with every default applied.
 */
export type FundusManifest = z.output<typeof manifestSchema>;
