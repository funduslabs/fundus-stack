import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";
import type { z } from "zod";
import type { createTenantHeadersSchema } from "../schemas/createTenantHeadersSchema.ts";
import type { tenantsCreateDocumentSchema } from "../schemas/tenantsCreateDocumentSchema.ts";

/**
 * What `createTenantHandler` reads from the request.
 */
export interface ICreateTenantRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.infer<typeof createTenantHeadersSchema>;
  /** The validated request body. */
  readonly body: z.infer<typeof tenantsCreateDocumentSchema>;
  /** The steps of directory, passed in by the route. */
  readonly directory: IDirectoryOperations;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
  /** The steps of registry, passed in by the route. */
  readonly registry: IRegistryOperations;
}
