import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { RESOLUTION_BATCH_SIZE } from "../constants/RESOLUTION_BATCH_SIZE.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { IQueuedSecretQuestion } from "../interfaces/IQueuedSecretQuestion.ts";
import type { ISecretClientContext } from "../interfaces/ISecretClientContext.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import { requestSecrets } from "./requestSecrets.ts";

/**
 * Asks the platform for one secret. Questions of one tenant that are asked
 * in the same turn of the event loop go out in one request, at most 100 each.
 *
 * @param context - What the secret client shares.
 * @param tenantId - The tenant of the secret.
 * @param question - What the service asks for.
 * @returns The secret, or why there is none.
 */
export function askSecret(
  context: ISecretClientContext,
  tenantId: string,
  question: ISecretQuestion,
): Promise<IResult<IBoundSecret, IApiError>> {
  const { queues } = context;
  return new Promise((answer) => {
    const queue = queues.get(tenantId);
    queues.set(tenantId, [...(queue ?? []), { question, answer }]);
    if (queue === undefined) queueMicrotask(() => sendQueue(context, tenantId));
  });
}

/** Sends the questions of a tenant that wait, in batches side by side. */
function sendQueue(context: ISecretClientContext, tenantId: string): void {
  const queue = context.queues.get(tenantId) ?? [];
  context.queues.delete(tenantId);
  for (let start = 0; start < queue.length; start += RESOLUTION_BATCH_SIZE) {
    void sendBatch(context, tenantId, queue.slice(start, start + RESOLUTION_BATCH_SIZE));
  }
}

/** Sends one batch and hands every question its answer. */
async function sendBatch(
  context: ISecretClientContext,
  tenantId: string,
  batch: readonly IQueuedSecretQuestion[],
): Promise<void> {
  const results = await requestSecrets(
    context,
    tenantId,
    batch.map(({ question }) => question),
  );
  for (const [index, { answer }] of batch.entries()) {
    answer(results[index] ?? err(malformedAnswer("POST /secret-resolutions")));
  }
}
