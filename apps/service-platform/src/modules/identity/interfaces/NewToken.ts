import type { Token } from "./Token.ts";

/**
 * A token to insert into the transaction's tenant.
 */
export type NewToken = Pick<Token, "id" | "tokenHash" | "principalType" | "subjectId" | "name" | "expiresAt">;
