import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { ISecretAnswer } from "../interfaces/ISecretAnswer.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import { findBoundSecrets } from "../repositories/findBoundSecrets.ts";
import { boundSecretAnswerOf } from "./boundSecretAnswerOf.ts";
import { callingServiceAccountOf } from "./callingServiceAccountOf.ts";
import { permittedBindingIdsOf } from "./permittedBindingIdsOf.ts";
import { refusedSecretAnswerOf } from "./refusedSecretAnswerOf.ts";

/**
 * The values of secrets bound to the calling service. A secret that is not
 * bound to it, does not exist or can no longer be used looks the same.
 *
 * @param context - The context of the request.
 * @param questions - What the service asks for.
 * @returns One answer per question, in their order.
 */
export async function resolveSecrets(
  context: IRequestContext,
  questions: readonly ISecretQuestion[],
): Promise<IResult<ISecretAnswer[], IRequestError>> {
  const consumer = callingServiceAccountOf(context);
  if (!consumer.isOk) return consumer;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const keyRing = await keyRingOf(tenantId);
  if (!keyRing.isOk) return keyRing;
  const bound = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      findBoundSecrets(transaction, {
        consumer: consumer.value,
        places: questions.flatMap((question) => ("reference" in question ? [question.place] : [])),
        declaredNames: questions.flatMap((question) =>
          "declaredName" in question ? [question.declaredName] : [],
        ),
      }),
  });
  const permitted = await permittedBindingIdsOf(
    context,
    bound.map((secret) => secret.bindingId),
  );
  if (!permitted.isOk) return permitted;
  const usable = bound.filter((secret) => permitted.value.has(secret.bindingId));
  return ok(
    questions.map((question) => {
      const secret = usable.find((candidate) => isAskedFor(candidate, question));
      if (secret !== undefined) {
        return boundSecretAnswerOf(question, { secret, tenantId, keyRing: keyRing.value });
      }
      return refusedSecretAnswerOf(question, "secret_not_bound", "No such secret is bound to this service.");
    }),
  );
}

/** Whether this is the secret a question asks for. */
function isAskedFor(secret: IBoundSecret, question: ISecretQuestion): boolean {
  if ("declaredName" in question) return secret.declaredName === question.declaredName;
  return secret.folderPath === question.place.folder && secret.name === question.place.name;
}
