import type { RequestFields } from "@fundusstack/server";

/** A request to an operation of the platform. */
export interface ExchangeInput {
  /** The request as the gateway received it. */
  readonly fields: RequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
}
