import type { z } from "zod";
import type { manifestObjectSchema } from "../schemas/manifestObjectSchema.ts";

/**
 * A product's manifest as the product writes it: members with a default
 * may be left out.
 */
export interface IFundusManifestSource extends z.input<typeof manifestObjectSchema> {}
