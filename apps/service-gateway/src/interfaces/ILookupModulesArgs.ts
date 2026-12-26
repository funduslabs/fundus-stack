import type { IRequestFields } from "@fundusstack/server-sdk/http";

/** The arguments of `lookupModules`. */
export interface ILookupModulesArgs {
  /** The request as the gateway received it. */
  readonly fields: IRequestFields;
  /** The path of the request as the client sent it. */
  readonly rawPath: string;
}
