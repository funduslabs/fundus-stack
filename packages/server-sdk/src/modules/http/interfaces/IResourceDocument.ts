import type { IJsonApiResource } from "./IJsonApiResource.ts";

/**
 * A JSON:API document with one primary resource.
 */
export interface IResourceDocument {
  /** The primary resource. */
  readonly data: IJsonApiResource;
  /** Related resources requested with `include`. */
  readonly included?: readonly IJsonApiResource[];
  /** Document-level `meta`. */
  readonly meta?: Readonly<Record<string, unknown>>;
}
