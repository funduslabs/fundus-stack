import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthorizeQuery } from "./IAuthorizeQuery.ts";

/** What the steps of an authorization request know once its application and `redirect_uri` are accepted. */
export interface IAuthorizeStep {
  /** The request. */
  readonly context: IRequestContext;
  /** The authorization request. */
  readonly request: IAuthorizeQuery;
  /** The tenant. */
  readonly tenantId: string;
  /** The tenant's issuer URL. */
  readonly issuer: string;
  /** The accepted application. */
  readonly applicationId: string;
  /** The redirect back to the application with the given parameters. */
  readonly back: (parameters: Readonly<Record<string, string>>) => string;
}
