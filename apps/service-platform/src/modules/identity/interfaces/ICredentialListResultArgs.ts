import type { IListPage } from "@fundusstack/server-sdk/http";
import type { IServiceAccountCredential } from "./IServiceAccountCredential.ts";

/**
 * A page of credentials to turn into a list document.
 */
export interface ICredentialListResultArgs {
  /** The page read. */
  readonly page: IListPage<IServiceAccountCredential>;
  /** The validated query, for its sparse fieldsets. */
  readonly query: Readonly<Record<string, unknown>>;
}
