import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { demoMailBudgetsOf } from "../../../services/demoMailBudgetsOf.ts";
import { INSTALLATION_CODES_KEY } from "../constants/INSTALLATION_CODES_KEY.ts";
import type { ISignInCodeBudgets } from "../interfaces/ISignInCodeBudgets.ts";
import type { ISignInCodeLane } from "../interfaces/ISignInCodeLane.ts";

/**
 * How many codes a day are mailed for sign-ins like this one, all together.
 * Users in browsers that are not known share one limit over the whole
 * installation (`rateLimits.signInCodesPerDay`), so what the mail service
 * allows beyond it is kept for everybody else. Known browsers count only in a
 * demo, for the limits of the demos (`demoMailBudgetsOf`), and operators for
 * none.
 *
 * @param lane - The realm, the address and whether the browser is known.
 * @returns The limits.
 */
export function signInCodeBudgetsOf(lane: ISignInCodeLane): ISignInCodeBudgets {
  if (lane.realm.kind === "operator") return { name: "installation", budgets: [] };
  if (lane.isKnownBrowser) return { name: "demo", budgets: demoMailBudgetsOf(lane.realm.tenant) };
  const limit = usePlatformConfig().rateLimits.signInCodesPerDay;
  return {
    name: "installation",
    budgets: limit === undefined ? [] : [{ key: INSTALLATION_CODES_KEY, limit }],
  };
}
