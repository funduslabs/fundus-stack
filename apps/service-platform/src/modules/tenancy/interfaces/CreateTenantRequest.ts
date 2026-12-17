import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { RegistryOperations } from "../../../interfaces/RegistryOperations.ts";
import type { z } from "zod";
import type { createTenantHeadersSchema } from "../schemas/createTenantHeadersSchema.ts";
import type { tenantsCreateDocumentSchema } from "../schemas/tenantsCreateDocumentSchema.ts";

/**
 * What `createTenantHandler` reads from the request.
 */
export interface CreateTenantRequest {
  /** The validated request headers (lower-case names). */
  readonly headers: z.output<typeof createTenantHeadersSchema>;
  /** The validated request body. */
  readonly body: z.output<typeof tenantsCreateDocumentSchema>;
  /** The steps of directory, passed in by the route. */
  readonly directory: DirectoryOperations;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
  /** The steps of registry, passed in by the route. */
  readonly registry: RegistryOperations;
}
