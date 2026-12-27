import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import { consumeSsoSignIn } from "../repositories/consumeSsoSignIn.ts";
import { ok } from "@fundusstack/platform-sdk/core";

/** Longest `state` accepted; the platform's are 43 characters. */
const MAX_STATE_LENGTH = 512;

/**
 * Takes the pending single sign-on of the `state` of a callback, once
 * (`consumeSsoSignIn`); a missing, unknown or used `state` finds none.
 *
 * @param context - The request.
 * @param realm - The tenant of the host.
 * @param state - The `state` of the callback.
 * @returns The sign-in as it was, or `undefined`.
 */
export async function takeSsoSignIn(
  context: IRequestContext,
  realm: ISignInRealm,
  state: string | undefined,
): Promise<ISignIn | undefined> {
  if (state === undefined || state === "" || state.length > MAX_STATE_LENGTH) return undefined;
  const taken = await runRealmTransaction(context, {
    realm,
    work: async (transaction) => ok(await consumeSsoSignIn(transaction, { stateHash: hashToken(state) })),
  });
  if (!taken.isOk) context.logger.error("single sign-on not read", { error: taken.error });
  return taken.isOk ? taken.value : undefined;
}
