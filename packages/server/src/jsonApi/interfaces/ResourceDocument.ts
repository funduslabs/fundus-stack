import type { JsonApiResource } from "./JsonApiResource.ts";

/**
 * A JSON:API document with one primary resource.
 */
export interface ResourceDocument {
  /** The primary resource. */
  readonly data: JsonApiResource;
  /** Related resources requested with `include`. */
  readonly included?: readonly JsonApiResource[];
  /** Document-level `meta`. */
  readonly meta?: Readonly<Record<string, unknown>>;
}
