import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { useSignInRefusals } from "../clients/useSignInRefusals.ts";
import { countMail } from "../../../services/countMail.ts";
import type { ICountSignInCodeArgs } from "../interfaces/ICountSignInCodeArgs.ts";
import { signInCodeBudgetsOf } from "./signInCodeBudgetsOf.ts";

/**
 * Counts a new code against its limits a day (`signInCodeBudgetsOf`) before it
 * is mailed, and logs once when the limit of the installation is reached.
 * Only a code that is mailed counts, else anybody could use the limit up with
 * invented addresses; for an address that cannot sign in it does the same
 * work beside the count, so the answer takes as long.
 *
 * @param context - The context of the request.
 * @param input - The realm, the address, the browser, the code and who signs in.
 * @returns Whether to mail the code: not when it is shared, the address cannot sign in, or the limit is
 *   full. The sign-in is answered the same: a refusal would tell which addresses can sign in.
 */
export async function countSignInCode(
  context: IRequestContext,
  input: ICountSignInCodeArgs,
): Promise<boolean> {
  if (!input.claim.isNew) return false;
  const { name, budgets } = signInCodeBudgetsOf(input);
  const isMailed = input.subjectId !== null;
  if (budgets.length === 0) return isMailed;
  const counted = isMailed ? budgets : budgets.map(({ key, limit }) => ({ key: `${key}:not-mailed`, limit }));
  const { count } = await countMail(input.claim.codeHash, counted);
  if (!isMailed) return false;
  if (count === 0) useSignInRefusals().add(1, { limit: name });
  if (name === "installation" && count === budgets[0]?.limit)
    context.logger.warn("sign-in codes of the installation used up for new browsers");
  return count > 0;
}
