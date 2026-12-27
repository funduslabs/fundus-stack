import type { z } from "zod";
import type { moduleCheckLookupAnswerSchema } from "../schemas/moduleCheckLookupAnswerSchema.ts";

/** Every customer module of the caller's tenant, active or switched off, with the tenant they belong to. */
export type IModuleCheckLookup = z.infer<typeof moduleCheckLookupAnswerSchema> & {
  /** The tenant of the caller's session. */
  readonly tenantId: string;
};
