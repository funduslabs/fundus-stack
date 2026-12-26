import type { IRequestFields } from "@fundusstack/server-sdk/http";

/** What `forwardThroughRoute` needs. */
export interface IForwardThroughRouteArgs {
  /** The request of the client. */
  readonly fields: IRequestFields;
  /** Slug of the service that registered the route. */
  readonly service: string;
  /** What the admission of the platform named: the target's address, the path below it, the JWT and the tenant. */
  readonly admission: {
    readonly base: string;
    readonly path: string;
    readonly token: string;
    readonly tenant: { readonly id: string; readonly authority?: string };
  };
}
