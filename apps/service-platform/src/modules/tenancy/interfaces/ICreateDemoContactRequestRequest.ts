import type { z } from "zod";
import type { createDemoContactRequestHeadersSchema } from "../schemas/createDemoContactRequestHeadersSchema.ts";
import type { demoContactRequestsCreateDocumentSchema } from "../schemas/demoContactRequestsCreateDocumentSchema.ts";

/**
 * What `createDemoContactRequestHandler` reads from the request.
 */
export interface ICreateDemoContactRequestRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createDemoContactRequestHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof demoContactRequestsCreateDocumentSchema>;
}
