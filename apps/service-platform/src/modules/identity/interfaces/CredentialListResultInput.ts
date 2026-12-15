import type { ListPage } from "@fundusstack/server";
import type { ServiceAccountCredential } from "./ServiceAccountCredential.ts";

/**
 * A page of credentials to turn into a list document.
 */
export interface CredentialListResultInput {
  /** The page read. */
  readonly page: ListPage<ServiceAccountCredential>;
  /** The validated query, for its sparse fieldsets. */
  readonly query: Readonly<Record<string, unknown>>;
}
