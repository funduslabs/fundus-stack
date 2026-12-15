import type { z } from "zod";
import type { localModulesCreateDocumentSchema } from "../schemas/localModulesCreateDocumentSchema.ts";

/**
 * The attributes of `POST /auth/local-modules`.
 */
export type CreateLocalModuleInput = z.output<typeof localModulesCreateDocumentSchema>["data"]["attributes"];
