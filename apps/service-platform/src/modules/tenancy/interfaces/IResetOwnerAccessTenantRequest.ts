import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { z } from "zod";
import type { IResetOwnerAccessOfTenantArgs } from "./IResetOwnerAccessOfTenantArgs.ts";
import type { resetOwnerAccessTenantPathSchema } from "../schemas/resetOwnerAccessTenantPathSchema.ts";
import type { resetOwnerAccessTenantHeadersSchema } from "../schemas/resetOwnerAccessTenantHeadersSchema.ts";
import type { resetOwnerAccessTenantRequestBodySchema } from "../schemas/resetOwnerAccessTenantRequestBodySchema.ts";

/**
 * What `resetOwnerAccessTenantHandler` reads from the request.
 */
export interface IResetOwnerAccessTenantRequest {
  /** The validated path parameters. */
  readonly path: z.infer<typeof resetOwnerAccessTenantPathSchema>;
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof resetOwnerAccessTenantHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof resetOwnerAccessTenantRequestBodySchema>;
  /** identity's `resetUserCredentials`, passed in by the route. */
  readonly resetUserCredentials: IResetOwnerAccessOfTenantArgs["resetUserCredentials"];
  /** The steps of directory, passed in by the route. */
  readonly directory: IDirectoryOperations;
}
