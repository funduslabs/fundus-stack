import type { DirectoryOperations } from "../../../interfaces/DirectoryOperations.ts";
import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { RegistryOperations } from "../../../interfaces/RegistryOperations.ts";
import type { tenantsCreateDocumentSchema } from "../schemas/tenantsCreateDocumentSchema.ts";
import type { z } from "zod";

/** The attributes of the request document. */
type TenantAttributes = z.output<typeof tenantsCreateDocumentSchema>["data"]["attributes"];

/**
 * The attributes of `POST /tenants`, with the steps of other modules that the creation runs.
 */
export interface CreateTenantInput extends TenantAttributes {
  /** The steps of directory, passed in by the route. */
  readonly directory: DirectoryOperations;
  /** The writes of access, passed in by the route. */
  readonly access: AccessOperations;
  /** The steps of registry, passed in by the route. */
  readonly registry: RegistryOperations;
}
