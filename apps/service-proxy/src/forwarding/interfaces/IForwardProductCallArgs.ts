import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro/h3";

/** What `forwardProductCall` needs. */
export interface IForwardProductCallArgs {
  /** The request, for its access log entry. */
  readonly event: H3Event;
  /** The request of the client. */
  readonly fields: IRequestFields;
  /** The path as the client sent it, in normalized form. */
  readonly rawPath: string;
  /** The slug of the product, customer service or service of the route. */
  readonly service: string;
  /** Whether the call came to the operator address, where only the services of the operators are reached. */
  readonly isOperatorAddress: boolean;
}
