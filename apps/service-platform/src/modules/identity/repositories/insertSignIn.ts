import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewSignIn } from "../interfaces/NewSignIn.ts";
import type { SignIn } from "../interfaces/SignIn.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Inserts a sign-in into the transaction's tenant or operator partition.
 */
export async function insertSignIn(transaction: TenantTransaction, input: NewSignIn): Promise<SignIn> {
  const [signIn] = await transaction.database
    .insert(identitySignIn)
    .values({ ...input, tenantId: transaction.tenantId })
    .returning();
  if (signIn === undefined) throw new Error("The sign-in was not inserted.");
  return signIn;
}
