import type { IRequestFields } from "@fundusstack/server-sdk/http";

/** What `admitProductCall` needs. */
export interface IAdmitProductCallArgs {
  /** The request to a product. */
  readonly fields: IRequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
  /** The slug of the product or customer service, the `audience` of its JWT. */
  readonly receiver: string;
  /** Whether the call came to the operator address: then only the operator's session is exchanged. */
  readonly isOperatorAddress: boolean;
}
