import type { IJsonApiResource } from "./IJsonApiResource.ts";

/**
 * What {@link createResourceDocument} needs.
 */
export interface ICreateResourceDocumentArgs {
  /** The primary resource. */
  readonly resource: IJsonApiResource;
  /** Related resources requested with `include`. */
  readonly included?: readonly IJsonApiResource[];
  /** Document-level `meta`, e.g. `meta.credential` of a `201`. */
  readonly meta?: Readonly<Record<string, unknown>>;
}
