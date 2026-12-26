import type { IGatewayRoute } from "./IGatewayRoute.ts";

/** A gateway route read on its own, with the `ETag` that changing or removing it needs. */
export type IVersionedGatewayRoute = IGatewayRoute & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
