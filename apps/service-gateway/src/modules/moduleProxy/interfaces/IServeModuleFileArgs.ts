import type { RequestFields } from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";

/** The arguments of `serveModuleFile`. */
export interface IServeModuleFileArgs {
  /** The application. */
  readonly application: ApplicationContext;
  /** The request event, where the access log learns the tenant. */
  readonly event: H3Event;
  /** The request as the gateway received it. */
  readonly fields: RequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
}
