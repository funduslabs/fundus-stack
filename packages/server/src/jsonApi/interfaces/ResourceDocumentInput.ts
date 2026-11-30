import type { JsonApiResource } from "./JsonApiResource.ts";

/**
 * What {@link createResourceDocument} needs.
 */
export interface ResourceDocumentInput {
  /** The primary resource. */
  readonly resource: JsonApiResource;
  /** Related resources requested with `include`. */
  readonly included?: readonly JsonApiResource[];
  /** Document-level `meta`, e.g. `meta.secret` of a `201`. */
  readonly meta?: Readonly<Record<string, unknown>>;
}
