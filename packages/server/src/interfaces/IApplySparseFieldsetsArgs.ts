import type { IJsonApiResource } from "./IJsonApiResource.ts";

/**
 * What {@link applySparseFieldsets} needs.
 */
export interface IApplySparseFieldsetsArgs {
  /** The resource to trim. */
  readonly resource: IJsonApiResource;
  /** Fieldsets by resource type, from `parseFieldsets`. */
  readonly fieldsets: Readonly<Record<string, readonly string[]>>;
}
