import type { RequestFields } from "@fundusstack/server";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";

/** What `forwardThroughRoute` needs. */
export interface ForwardThroughRouteInput {
  readonly application: ApplicationContext;
  /** The request of the client. */
  readonly fields: RequestFields;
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
