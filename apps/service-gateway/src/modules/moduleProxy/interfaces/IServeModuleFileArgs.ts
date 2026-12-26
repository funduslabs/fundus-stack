import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro/h3";

/** The arguments of `serveModuleFile`. */
export interface IServeModuleFileArgs {
  /** The request event, where the access log learns the tenant. */
  readonly event: H3Event;
  /** The request as the gateway received it. */
  readonly fields: IRequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
}
