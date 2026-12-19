import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import type { IFindSignInArgs } from "../interfaces/IFindSignInArgs.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Finds a sign-in and locks it until the transaction ends, so concurrent
 * code checks cannot both use the same attempt.
 */
export async function findSignIn(
  transaction: ITenantTransaction,
  input: IFindSignInArgs,
): Promise<ISignIn | undefined> {
  const [signIn] = await transaction.database
    .select()
    .from(identitySignIn)
    .where(and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.id, input.signInId)))
    .limit(1)
    .for("update");
  return signIn;
}
