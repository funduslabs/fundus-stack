import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IApplication } from "./IApplication.ts";
import type { IPendingAuthorization } from "./IPendingAuthorization.ts";

/** What the transaction of a decision knows besides the request. */
export interface IDecisionStep {
  /** The transaction of the tenant the decision is recorded in. */
  readonly transaction: ITenantTransaction;
  /** The pending authorization being decided, locked by the transaction. */
  readonly authorization: IPendingAuthorization;
  /** The application that asked for the authorization. */
  readonly application: IApplication;
  /** Builds the URL back to the application's redirect URI with the given query parameters. */
  readonly back: (parameters: Readonly<Record<string, string>>) => string;
}
