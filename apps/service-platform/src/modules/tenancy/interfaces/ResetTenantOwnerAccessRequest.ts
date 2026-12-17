import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { z } from "zod";
import type { TenantOwnerAccessResetInput } from "./TenantOwnerAccessResetInput.ts";
import type { resetTenantOwnerAccessPathSchema } from "../schemas/resetTenantOwnerAccessPathSchema.ts";
import type { resetTenantOwnerAccessHeadersSchema } from "../schemas/resetTenantOwnerAccessHeadersSchema.ts";
import type { resetTenantOwnerAccessRequestBodySchema } from "../schemas/resetTenantOwnerAccessRequestBodySchema.ts";

/**
 * What `resetTenantOwnerAccessHandler` reads from the request.
 */
export interface ResetTenantOwnerAccessRequest {
  /** The validated path parameters. */
  readonly path: z.output<typeof resetTenantOwnerAccessPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof resetTenantOwnerAccessHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof resetTenantOwnerAccessRequestBodySchema>;
  /** identity's `resetUserCredentials`, passed in by the route. */
  readonly resetUserCredentials: TenantOwnerAccessResetInput["resetUserCredentials"];
  /** The steps of directory, passed in by the route. */
  readonly directory: DirectoryOperations;
}
