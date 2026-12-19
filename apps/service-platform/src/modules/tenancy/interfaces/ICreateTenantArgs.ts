import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IRegistryOperations } from "../../../interfaces/IRegistryOperations.ts";
import type { tenantsCreateDocumentSchema } from "../schemas/tenantsCreateDocumentSchema.ts";
import type { z } from "zod";

/** The attributes of the request document. */
type ITenantAttributes =
  z.infer<typeof tenantsCreateDocumentSchema> extends {
    readonly data: { readonly attributes: infer TAttributes };
  }
    ? TAttributes
    : never;

/**
 * The attributes of `POST /tenants`, with the steps of other modules that the creation runs.
 */
export interface ICreateTenantArgs extends ITenantAttributes {
  /** The steps of directory, passed in by the route. */
  readonly directory: IDirectoryOperations;
  /** The writes of access, passed in by the route. */
  readonly access: IAccessOperations;
  /** The steps of registry, passed in by the route. */
  readonly registry: IRegistryOperations;
}
