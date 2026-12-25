import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useValkey } from "../../../clients/useValkey.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { SPEND_SIGN_IN_CODE_SCRIPT } from "../constants/SPEND_SIGN_IN_CODE_SCRIPT.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import { signInCodeKeysOf } from "./signInCodeKeysOf.ts";

/**
 * Uses the right code of a sign-in up. Several sign-ins of an address can
 * share one code (`claimSignInCode`), but it signs in only once, on every
 * replica; no later sign-in gets it.
 *
 * @param realm - The tenant or the operator partition.
 * @param signIn - The sign-in whose code was right.
 * @returns Whether this was its first use.
 */
export async function spendSignInCode(
  realm: ISignInRealm,
  signIn: Pick<ISignIn, "email" | "codeHash">,
): Promise<boolean> {
  const { email, codeHash } = signIn;
  if (email === null || codeHash === null) return false;
  const { signInCode } = usePlatformConfig().durations;
  const spent = await useValkey().eval(
    SPEND_SIGN_IN_CODE_SCRIPT,
    3,
    `fundus:sign-in-codes:used:${hashToken(codeHash)}`,
    signInCodeKeysOf({ realm, email, isKnownBrowser: false }).code,
    signInCodeKeysOf({ realm, email, isKnownBrowser: true }).code,
    codeHash,
    // A code is shared until `signInCode` after its mail, and a sign-in that got it then lasts as long again.
    2 * signInCode,
  );
  return spent === 1;
}
