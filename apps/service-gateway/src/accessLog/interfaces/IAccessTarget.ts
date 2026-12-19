/** What the forwarding learned about a request for its access log entry. */
export interface IAccessTarget {
  /** The OpenAPI document of the service that serves the request, whose path templates name its path. */
  readonly documentUrl?: string;
  /** The path to log when the document has no template for it; by default the one of `fallbackPathOf`. */
  readonly fallback?: string;
  /** The tenant of the caller, once it is known. */
  readonly tenantId?: string;
}

declare module "nitro/h3" {
  interface H3EventContext {
    /** What the forwarding recorded about the request for its access log entry (`ACCESS_TARGET_KEY`). */
    "fundus.accessTarget"?: IAccessTarget;
  }
}
