import type { RequestFields } from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";

/** What `forwardProductCall` needs. */
export interface ProductCallInput {
  /** The request, for its access log entry. */
  readonly event: H3Event;
  readonly application: ApplicationContext;
  /** The request of the client. */
  readonly fields: RequestFields;
  /** The path as the client sent it, in normalized form. */
  readonly rawPath: string;
  /** The slug of the product, customer service or service of the route. */
  readonly service: string;
}
