import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { ISecretAnswer } from "../interfaces/ISecretAnswer.ts";
import type { ISecretQuestion } from "../interfaces/ISecretQuestion.ts";
import { boundSecretAnswerOf } from "./boundSecretAnswerOf.ts";
import { callingServiceAccountOf } from "./callingServiceAccountOf.ts";
import { findAskedSecrets } from "./findAskedSecrets.ts";
import { permittedBindingIdsOf } from "./permittedBindingIdsOf.ts";
import { refusedSecretAnswerOf } from "./refusedSecretAnswerOf.ts";
import { resolveSourceSecrets } from "./resolveSourceSecrets.ts";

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
  const bound = await findAskedSecrets(context, { tenantId, consumer: consumer.value, questions });
  const permitted = await permittedBindingIdsOf(
    context,
    bound.map((secret) => secret.bindingId),
  );
  if (!permitted.isOk) return permitted;
  const usable = bound.filter((secret) => permitted.value.has(secret.bindingId));
  const sourced = await resolveSourceSecrets(tenant.value, usable);
  return ok(
    questions.map((question) => {
      const secret = usable.find((candidate) => isAskedFor(candidate, question));
      if (secret !== undefined) {
        return boundSecretAnswerOf(question, {
          secret,
          tenantId,
          keyRing: keyRing.value,
          sourced: sourced.get(secret.bindingId),
        });
      }
      return refusedSecretAnswerOf(question, "secret_not_bound", "No such secret is bound to this service.");
    }),
  );
}

/** Whether this is the secret a question asks for. */
function isAskedFor(secret: IBoundSecret, question: ISecretQuestion): boolean {
  if ("declaredName" in question) return secret.declaredName === question.declaredName;
  return secret.path === question.place.folder && secret.name === question.place.name;
}
