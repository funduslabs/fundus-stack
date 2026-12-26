import { FundusError } from "@fundusstack/platform-sdk/core";
import { SECRET_SOURCE_PROBLEMS } from "../constants/SECRET_SOURCE_PROBLEMS.ts";
import type { ISourceAnswer } from "../interfaces/ISourceAnswer.ts";

/**
 * What a secret source may hold: the platform asks the source live, and that
 * it does not answer or refuses the platform is a state to show and not a
 * failure of the request. A path the source does not have holds nothing.
 *
 * @param reading What is being read.
 * @returns What was found, or the problem of the source; rejects with every other error.
 */
export async function answerOfSource<TItem>(
  reading: Promise<readonly TItem[]>,
): Promise<ISourceAnswer<TItem>> {
  try {
    return { items: await reading };
  } catch (error) {
    if (!(error instanceof FundusError)) throw error;
    if (error.code === "secret_not_found") return { items: [] };
    const problem = Object.entries(SECRET_SOURCE_PROBLEMS).find(([code]) => code === error.code)?.[1];
    if (problem === undefined) throw error;
    return { items: [], problem };
  }
}
