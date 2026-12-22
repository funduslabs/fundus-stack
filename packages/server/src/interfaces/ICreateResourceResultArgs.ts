import type { IJsonApiResource } from "./IJsonApiResource.ts";

/**
 * What `createResourceResult` turns into a handler result.
 */
export interface ICreateResourceResultArgs {
  /** The documented success status, e.g. `200`. */
  readonly status: number;
  /** The whole resource; its `ETag` is computed from it. */
  readonly resource: IJsonApiResource;
  /** Sparse fieldsets of the request (`parseFieldsets`); the document holds only these fields. */
  readonly fieldsets?: Readonly<Record<string, readonly string[]>>;
  /** Linkage `include` asked for; part of the document, not of the `ETag`. */
  readonly includedRelationships?: Readonly<Record<string, unknown>>;
  /** Related resources requested with `include`. */
  readonly included?: readonly IJsonApiResource[];
  /** Document-level `meta`, e.g. `meta.credential` of a `201`. */
  readonly meta?: Readonly<Record<string, unknown>>;
}
