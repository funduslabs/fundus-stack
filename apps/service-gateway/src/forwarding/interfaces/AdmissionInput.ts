import type { IRequestFields } from "@fundusstack/server";

/** What `admitProductCall` needs. */
export interface AdmissionInput {
  /** The request to a product. */
  readonly fields: IRequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
  /** The slug of the product or customer service, the `audience` of its JWT. */
  readonly receiver: string;
}
