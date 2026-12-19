import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IApplication } from "./IApplication.ts";
import type { IPendingAuthorization } from "./IPendingAuthorization.ts";

/** What the transaction of a decision knows besides the request. */
export interface IDecisionStep {
  readonly transaction: ITenantTransaction;
  readonly authorization: IPendingAuthorization;
  readonly application: IApplication;
  readonly back: (parameters: Readonly<Record<string, string>>) => string;
}
