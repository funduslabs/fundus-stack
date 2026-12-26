import type { IRequestFields } from "@fundusstack/server-sdk/http";

/** A request to an operation of the platform. */
export interface IReplaceCredentialsArgs {
  /** The request as the gateway received it. */
  readonly fields: IRequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
}
