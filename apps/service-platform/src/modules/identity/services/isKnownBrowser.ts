import { z } from "zod";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { IIsKnownBrowserArgs } from "../interfaces/IIsKnownBrowserArgs.ts";
import { findSignIn } from "../repositories/findSignIn.ts";

/**
 * Whether a sign-in with the address completed in this browser, by its
 * cookie (`toKnownBrowserCookie`) and the sign-in the cookie names, which is
 * kept for `durations.sessionRetention` and forgets the browser when its
 * session is signed out. It opens nothing: such a browser only has pauses
 * and limits of its own, which nobody else can use up.
 *
 * @param transaction - The transaction of the realm.
 * @param input - The cookie and the address.
 * @returns Whether the browser is known.
 */
export async function isKnownBrowser(
  transaction: ITenantTransaction,
  input: IIsKnownBrowserArgs,
): Promise<boolean> {
  const [id, token] = (input.cookie ?? "").split(".", 2);
  const signInId = z.uuid().safeParse(id);
  if (!signInId.success || token === undefined) return false;
  const signIn = await findSignIn(transaction, { signInId: signInId.data });
  return signIn?.email === input.email && signIn.knownBrowserHash === hashToken(token);
}
