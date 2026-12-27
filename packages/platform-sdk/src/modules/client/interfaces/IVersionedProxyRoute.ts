import type { IProxyRoute } from "./IProxyRoute.ts";

/** A proxy route read on its own, with the `ETag` that changing or removing it needs. */
export type IVersionedProxyRoute = IProxyRoute & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
