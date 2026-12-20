import type { z } from "zod";
import type { testIdentityProviderPathSchema } from "../schemas/testIdentityProviderPathSchema.ts";

/**
 * What `testIdentityProviderHandler` reads from the request.
 */
export interface ITestIdentityProviderRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof testIdentityProviderPathSchema>;
}
