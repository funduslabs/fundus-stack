import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { z } from "zod";
import type { TenantOwnerAccessResetInput } from "./TenantOwnerAccessResetInput.ts";
import type { resetOwnerAccessTenantPathSchema } from "../schemas/resetOwnerAccessTenantPathSchema.ts";
import type { resetOwnerAccessTenantHeadersSchema } from "../schemas/resetOwnerAccessTenantHeadersSchema.ts";
import type { resetOwnerAccessTenantRequestBodySchema } from "../schemas/resetOwnerAccessTenantRequestBodySchema.ts";

/**
 * What `resetOwnerAccessTenantHandler` reads from the request.
 */
export interface ResetOwnerAccessTenantRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof resetOwnerAccessTenantPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof resetOwnerAccessTenantHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof resetOwnerAccessTenantRequestBodySchema>;
  /** identity's `resetUserCredentials`, passed in by the route. */
  readonly resetUserCredentials: TenantOwnerAccessResetInput["resetUserCredentials"];
  /** The steps of directory, passed in by the route. */
  readonly directory: DirectoryOperations;
}
