import type { LocalModule } from "./LocalModule.ts";

/** A local module with the `ETag` that changing or removing it needs. */
export type VersionedLocalModule = LocalModule & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
