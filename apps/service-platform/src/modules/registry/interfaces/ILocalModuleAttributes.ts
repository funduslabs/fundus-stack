import type { z } from "zod";
import type { localModulesCreateDocumentSchema } from "../schemas/localModulesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /auth/local-modules`.
 */
export type ILocalModuleAttributes =
  z.infer<typeof localModulesCreateDocumentSchema> extends {
    readonly data: { readonly attributes: infer TAttributes };
  }
    ? TAttributes
    : never;
