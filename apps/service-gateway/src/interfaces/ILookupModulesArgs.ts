import type { RequestFields } from "@fundusstack/server";
import type { ApplicationContext } from "./ApplicationContext.ts";

/** The arguments of `lookupModules`. */
export interface ILookupModulesArgs {
  /** The application. */
  readonly application: ApplicationContext;
  /** The request as the gateway received it. */
  readonly fields: RequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
}
