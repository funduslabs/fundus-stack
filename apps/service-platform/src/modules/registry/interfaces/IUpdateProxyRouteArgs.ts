import type { IProxyRoutesUpdateDocument } from "./IProxyRoutesUpdateDocument.ts";

/**
 * What `PATCH /proxy-routes/{id}` asks for.
 */
export interface IUpdateProxyRouteArgs {
  /** Id of the route in the path. */
  readonly proxyRouteId: string;
  /** The update document. */
  readonly document: IProxyRoutesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
