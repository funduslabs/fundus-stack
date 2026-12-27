import { readCookie } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInCodeLane } from "../interfaces/ISignInCodeLane.ts";
import type { ISignInCodeLaneOfArgs } from "../interfaces/ISignInCodeLaneOfArgs.ts";
import { isKnownBrowser } from "./isKnownBrowser.ts";
import { knownBrowserLifetimeOf } from "./knownBrowserLifetimeOf.ts";
import { KNOWN_BROWSER_COOKIE_NAME } from "./KNOWN_BROWSER_COOKIE_NAME.ts";

/**
 * With whose sign-ins and codes a sign-in is counted: those of the address,
 * apart when this browser signed in with it before.
 *
 * @param context - The context of the request.
 * @param input - The transaction of the realm, the realm and the address, lower case.
 * @returns The lane.
 */
export async function signInCodeLaneOf(
  context: IRequestContext,
  input: ISignInCodeLaneOfArgs,
): Promise<ISignInCodeLane> {
  const { transaction, realm, email } = input;
  // A demo that ended knows no browser any more, whatever cookie comes.
  const cookie =
    knownBrowserLifetimeOf(realm) === 0 ? undefined : readCookie(context.request, KNOWN_BROWSER_COOKIE_NAME);
  return { realm, email, isKnownBrowser: await isKnownBrowser(transaction, { cookie, email }) };
}
