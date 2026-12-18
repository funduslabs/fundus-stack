import type { ISubjectReference } from "@fundusstack/authz";
import type { CatalogueInput } from "./CatalogueInput.ts";

/**
 * Asks which permissions of the tenant's catalogue a subject holds.
 */
export interface EffectivePermissionsInput extends CatalogueInput {
  /** The user, team or service account. */
  readonly subject: ISubjectReference;
}
