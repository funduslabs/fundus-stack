import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SignIn } from "../interfaces/SignIn.ts";
import type { SignInIdInput } from "../interfaces/SignInIdInput.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Finds a sign-in and locks it until the transaction ends, so concurrent
 * code checks cannot both use the same attempt.
 */
export async function findSignIn(
  transaction: TenantTransaction,
  input: SignInIdInput,
): Promise<SignIn | undefined> {
  const [signIn] = await transaction.database
    .select()
    .from(identitySignIn)
    .where(and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.id, input.signInId)))
    .limit(1)
    .for("update");
  return signIn;
}
