import type { CatalogueInput } from "../../../interfaces/CatalogueInput.ts";
import type { LinkageEntry } from "../../../interfaces/LinkageEntry.ts";

/**
 * The `relationships.permissions` of a role, to check against the tenant's catalogue.
 */
export interface CatalogueEntriesInput extends CatalogueInput {
  /** The linkage entries, in document order. */
  readonly entries: readonly LinkageEntry[];
}
