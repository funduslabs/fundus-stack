import { FundusError } from "@fundusstack/core";
import { SECRET_SOURCE_ERRORS } from "../constants/SECRET_SOURCE_ERRORS.ts";
import type { ISecretList } from "../interfaces/ISecretList.ts";
import type { ISecretResource } from "../interfaces/ISecretResource.ts";

/**
 * Secrets that a secret source may hold: the platform asks the source live,
 * and that it does not answer or refuses the platform is a state to show and
 * not a failure of the request.
 *
 * @param secrets The secrets being read.
 * @returns The secrets, or that their source is unavailable; rejects with every other error.
 */
export async function listSecretsOfSource(
  secrets: Promise<readonly ISecretResource[]>,
): Promise<ISecretList> {
  try {
    return { secrets: await secrets, isSourceUnavailable: false };
  } catch (error) {
    if (error instanceof FundusError && SECRET_SOURCE_ERRORS.some((code) => code === error.code)) {
      return { secrets: [], isSourceUnavailable: true };
    }
    throw error;
  }
}
