import type { z } from "zod";
import type { createSecretBindingHeadersSchema } from "../schemas/createSecretBindingHeadersSchema.ts";
import type { secretBindingsCreateDocumentSchema } from "../schemas/secretBindingsCreateDocumentSchema.ts";

/** What `createSecretBindingHandler` reads from the request. */
export interface ICreateSecretBindingRequest {
  /** The validated header parameters. */
  readonly headers: z.infer<typeof createSecretBindingHeadersSchema>;
  /** The validated document. */
  readonly body: z.infer<typeof secretBindingsCreateDocumentSchema>;
}
