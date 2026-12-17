import type { z } from "zod";
import type { moduleLookupAnswerSchema } from "../schemas/moduleLookupAnswerSchema.ts";

/** The modules of the caller's tenant and the caller's local modules, with the tenant they belong to. */
export type IModuleLookup = z.infer<typeof moduleLookupAnswerSchema> & {
  /** The tenant of the caller's session. */
  readonly tenantId: string;
};
