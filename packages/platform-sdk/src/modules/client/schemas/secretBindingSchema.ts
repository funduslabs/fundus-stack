import { z } from "zod";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";

/** zod schema of a `secret-bindings` resource: its attributes with `id`. What is removed depends on them, so none may be missing. */
export const secretBindingSchema: z.ZodType<ISecretBinding> = z.object({
  id: z.string(),
  reference: z.string(),
  object: z.string().nullable(),
  declaredName: z.string().nullable(),
  createdAt: z.string(),
});
