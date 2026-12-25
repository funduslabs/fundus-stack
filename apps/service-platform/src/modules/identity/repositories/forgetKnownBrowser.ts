import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Forgets the browser that completed the sign-in of a session, so its
 * cookie proves nothing any more.
 *
 * @param transaction - The transaction of the tenant or operator partition the session belongs to.
 * @param input - The session that is signed out.
 */
export async function forgetKnownBrowser(
  transaction: ITenantTransaction,
  input: { readonly sessionId: string },
): Promise<void> {
  await transaction.database
    .update(identitySignIn)
    .set({ knownBrowserHash: null, updatedAt: new Date() })
    .where(
      and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.sessionId, input.sessionId)),
    );
}
