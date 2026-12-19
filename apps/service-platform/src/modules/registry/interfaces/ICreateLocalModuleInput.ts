import type { z } from "zod";
import type { localModulesCreateDocumentSchema } from "../schemas/localModulesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /auth/local-modules`.
 */
export type ICreateLocalModuleInput = z.infer<typeof localModulesCreateDocumentSchema>["data"]["attributes"];
