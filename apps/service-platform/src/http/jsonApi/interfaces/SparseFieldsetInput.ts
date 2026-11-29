import type { JsonApiResource } from "./JsonApiResource.ts";

/**
 * What {@link applySparseFieldsets} needs.
 */
export interface SparseFieldsetInput {
  /** The resource to trim. */
  readonly resource: JsonApiResource;
  /** Fieldsets by resource type, from `parseFieldsets`. */
  readonly fieldsets: Readonly<Record<string, readonly string[]>>;
}
