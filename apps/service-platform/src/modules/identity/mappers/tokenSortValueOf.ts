import type { Token } from "../interfaces/Token.ts";
import type { TokenSortField } from "../interfaces/TokenSortField.ts";

/**
 * The cursor value of a token for a sort field; `-infinity` for a token
 * never used.
 */
export function tokenSortValueOf(token: Token, field: string): string {
  const values: Readonly<Record<TokenSortField, string>> = {
    createdAt: token.createdAt.toISOString(),
    lastUsedAt: token.lastUsedAt?.toISOString() ?? "-infinity",
    id: token.id,
  };
  return values[field as TokenSortField];
}
