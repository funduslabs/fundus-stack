import type { z } from "zod";
import type { secretResolutionsCreateDocumentSchema } from "../schemas/secretResolutionsCreateDocumentSchema.ts";

/** What `createSecretResolutionHandler` reads from the request. */
export interface ICreateSecretResolutionRequest {
  /** The validated document. */
  readonly body: z.infer<typeof secretResolutionsCreateDocumentSchema>;
}
