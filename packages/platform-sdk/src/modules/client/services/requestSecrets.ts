import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { toPlatformError } from "../errors/toPlatformError.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { ISecretClientContext } from "../interfaces/ISecretClientContext.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import { secretResolutionSchema } from "../schemas/secretResolutionSchema.ts";
import { answerOf } from "./answerOf.ts";
import { createPlatformApi } from "./createPlatformApi.ts";
import { secretAnswerOf } from "./secretAnswerOf.ts";
import { withTimeLimit } from "./withTimeLimit.ts";

/**
 * `POST /secret-resolutions` as the service itself. It never rejects, and no
 * error keeps a `cause`: that of a body that is not JSON quotes the body.
 *
 * @param context - What the secret client shares.
 * @param tenantId - The tenant of the secrets.
 * @param questions - At most 100 entries.
 * @returns One result per entry, in their order.
 */
export async function requestSecrets(
  context: ISecretClientContext,
  tenantId: string,
  questions: readonly ISecretQuestion[],
): Promise<readonly IResult<IBoundSecret, IApiError>[]> {
  const answer = await withTimeLimit(context.timeoutMs, (signal) =>
    send(context, { tenantId, questions, signal }),
  );
  if (answer.isOk) return answer.value;
  const { cause: _cause, ...error } = answer.error;
  return questions.map(() => err(error));
}

/** Sends the request and reads one result per entry. */
async function send(
  context: ISecretClientContext,
  request: {
    readonly tenantId: string;
    readonly questions: readonly ISecretQuestion[];
    readonly signal: AbortSignal;
  },
): Promise<IResult<readonly IResult<IBoundSecret, IApiError>[], IApiError>> {
  const { tenantId, questions, signal } = request;
  const { credentials, ...connection } = context.input;
  const api = createPlatformApi({ ...connection, transport: credentials.forTenant(tenantId), tenantId });
  const answer = await answerOf(
    api.POST("/api/platform/v1/secret-resolutions", {
      body: { data: { type: "secret-resolutions", attributes: { entries: [...questions] } } },
      headers: { ...jsonApiAccept, "content-type": "application/vnd.api+json" },
      signal,
    }),
  );
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (!response.ok) return err(toPlatformError(response, error));
  const results = secretResolutionSchema.safeParse(data).data?.meta.secret;
  if (results?.length !== questions.length) return err(malformedAnswer("POST /secret-resolutions"));
  return ok(questions.map((question, index) => secretAnswerOf(question, results[index])));
}
