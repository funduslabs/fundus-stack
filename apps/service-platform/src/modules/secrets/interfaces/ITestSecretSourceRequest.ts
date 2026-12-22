import type { z } from "zod";
import type { testSecretSourcePathSchema } from "../schemas/testSecretSourcePathSchema.ts";

/** What `testSecretSourceHandler` reads from the request. */
export interface ITestSecretSourceRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof testSecretSourcePathSchema>;
}
