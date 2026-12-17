import type { RequestFields } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";

/** The arguments of `serveHostPage`. */
export interface IServeHostPageArgs {
  /** The application. */
  readonly application: ApplicationContext;
  /** The request as the gateway received it. */
  readonly fields: RequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
  /** The base URL of `app-platform`. */
  readonly appPlatformUrl: string;
}
