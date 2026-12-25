import { z } from "zod";
import { useValkey } from "../clients/useValkey.ts";
import { COUNT_MAIL_SCRIPT } from "../constants/COUNT_MAIL_SCRIPT.ts";
import { MAIL_DAY_MS } from "../constants/MAIL_DAY_MS.ts";
import type { IMailBudget } from "../interfaces/IMailBudget.ts";
import type { IMailCount } from "../interfaces/IMailCount.ts";

/** What the script answers. */
const answerSchema = z.tuple([z.number(), z.number()]);

/**
 * Counts a mail against its limits a day, in one step for every replica: in
 * all of them, or in none when one is full.
 *
 * @param mailId - An ID of the mail that no other has.
 * @param budgets - The limits it counts for, at least one.
 * @returns The mails of the first limit with this one, or `0` and how long to wait.
 */
export async function countMail(mailId: string, budgets: readonly IMailBudget[]): Promise<IMailCount> {
  const keys = budgets.map((budget) => budget.key);
  const limits = budgets.map((budget) => budget.limit);
  const answer = await useValkey().eval(
    COUNT_MAIL_SCRIPT,
    keys.length,
    ...keys,
    mailId,
    MAIL_DAY_MS,
    ...limits,
  );
  const [count, waitMs] = answerSchema.parse(answer);
  return { count, waitMs };
}
