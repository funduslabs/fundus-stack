import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import type { Token } from "./Token.ts";

/**
 * A page of tokens to turn into a list document.
 */
export interface TokenListResultInput {
  /** The page read. */
  readonly page: ListPage<Token>;
  /** The validated query, for its sparse fieldsets. */
  readonly query: Readonly<Record<string, unknown>>;
}
