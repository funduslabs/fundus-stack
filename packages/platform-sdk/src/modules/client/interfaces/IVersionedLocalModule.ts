import type { ILocalModule } from "./ILocalModule.ts";

/** A local module with the `ETag` that changing or removing it needs. */
export type IVersionedLocalModule = ILocalModule & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
