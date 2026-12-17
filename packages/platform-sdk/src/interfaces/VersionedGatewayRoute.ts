import type { GatewayRoute } from "./GatewayRoute.ts";

/** A gateway route read on its own, with the `ETag` that changing or removing it needs. */
export type VersionedGatewayRoute = GatewayRoute & {
  /** The strong `ETag` of the answer; pass it to `update` or `delete`. */
  readonly etag: string;
};
