import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IConsumeSsoSignInArgs } from "../interfaces/IConsumeSsoSignInArgs.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Takes the single sign-on in `sso_pending` with the `state` of a
 * callback, once: it locks the row and removes the hash of the `state`,
 * the `nonce` and the PKCE verifier from it, so no later callback finds
 * it, and returns the sign-in as it was.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The hash of the `state`.
 * @returns The sign-in before it was taken, or `undefined` when no pending one has this `state`.
 */
export async function consumeSsoSignIn(
  transaction: ITenantTransaction,
  input: IConsumeSsoSignInArgs,
): Promise<ISignIn | undefined> {
  const [signIn] = await transaction.database
    .select()
    .from(identitySignIn)
    .where(
      and(
        eq(identitySignIn.tenantId, transaction.tenantId),
        eq(identitySignIn.stateHash, input.stateHash),
        eq(identitySignIn.method, "sso"),
        eq(identitySignIn.status, "sso_pending"),
      ),
    )
    .limit(1)
    .for("update");
  if (signIn === undefined) return undefined;
  await transaction.database
    .update(identitySignIn)
    .set({ stateHash: null, nonce: null, codeVerifier: null, updatedAt: new Date() })
    .where(and(eq(identitySignIn.tenantId, transaction.tenantId), eq(identitySignIn.id, signIn.id)));
  return signIn;
}
