import { and, eq, or } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFormerUser } from "../interfaces/IFormerUser.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Deletes every sign-in of a deleted user, also those started with its
 * address while it could not sign in.
 */
export async function deleteSignInRows(transaction: ITenantTransaction, input: IFormerUser): Promise<void> {
  await transaction.database
    .delete(identitySignIn)
    .where(
      and(
        eq(identitySignIn.tenantId, transaction.tenantId),
        or(eq(identitySignIn.subjectId, input.userId), eq(identitySignIn.email, input.email)),
      ),
    );
}
