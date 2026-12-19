import type { IAuthorizeQuery } from "./IAuthorizeQuery.ts";
import type { IGrantDraft } from "./IGrantDraft.ts";

/**
 * The grant an authorization request asks for, to compare with the remembered consents.
 */
export interface IConsentOutcomeOfArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** The grant asked for. */
  readonly draft: IGrantDraft;
  /** The authorization request. */
  readonly request: IAuthorizeQuery;
}
