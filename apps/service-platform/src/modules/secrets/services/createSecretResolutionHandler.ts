import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateSecretResolutionRequest } from "../interfaces/ICreateSecretResolutionRequest.ts";
import { resolveSecrets } from "./resolveSecrets.ts";
import { secretQuestionOf } from "./secretQuestionOf.ts";

/**
 * `createSecretResolution`: the values of secrets bound to the calling
 * service, in `meta.secret`, never cached.
 *
 * @param context - The context of the request.
 * @param input - The validated document.
 * @returns `200` with one result per entry.
 */
export async function createSecretResolutionHandler(
  context: IRequestContext,
  input: ICreateSecretResolutionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { entries } = input.body.data.attributes;
  const answers = await resolveSecrets(
    context,
    entries.map((entry) => secretQuestionOf(entry)),
  );
  if (!answers.isOk) return answers;
  return ok({
    status: 200,
    document: { meta: { secret: answers.value } },
    headers: { "cache-control": "no-store" },
  });
}
