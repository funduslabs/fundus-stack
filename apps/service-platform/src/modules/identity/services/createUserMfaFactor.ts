import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { KeyRing } from "@fundusstack/secrets";
import type { RequestError } from "@fundusstack/server";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { createTotpSecret } from "../../../services/createTotpSecret.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { CreatedMfaFactor } from "../interfaces/CreatedMfaFactor.ts";
import type { CreateUserMfaFactorInput } from "../interfaces/CreateUserMfaFactorInput.ts";
import type { RealmTransactionStep } from "../interfaces/RealmTransactionStep.ts";
import { toOtpauthUri } from "./toOtpauthUri.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";
import { findPendingMfaFactor } from "../repositories/findPendingMfaFactor.ts";
import { insertMfaFactor } from "../repositories/insertMfaFactor.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";
import { partitionOf } from "../../../services/partitionOf.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Adds a pending authenticator app for the caller and returns its
 * `otpauth://` URI once; `platform.mfa_factor.created`. Only for oneself (`403`
 * otherwise). With an active app the session must be recent (`403`); one
 * pending app at a time (`409`); a blank name is `422`.
 *
 * @param context - The context of the request.
 * @param input - The user and the name of the app.
 * @returns The pending app and its URI, or why it was refused.
 */
export async function createUserMfaFactor(
  context: RequestContext,
  input: CreateUserMfaFactorInput,
): Promise<IResult<CreatedMfaFactor, RequestError>> {
  if (input.name.trim() === "") {
    return err({
      code: "validation_failed",
      detail: "The name must not be blank.",
      source: { pointer: "/data/attributes/name" },
    });
  }
  const realm = userRealmOf(context);
  if (!realm.isOk) return realm;
  const ring = await mfaKeyRingOf(context, realm.value);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => addFactor(context, { transaction, realm: realm.value, keyRing }, input),
  });
}

/** Checks that the caller may add an app and stores it as pending. */
async function addFactor(
  context: RequestContext,
  step: RealmTransactionStep & { readonly keyRing: KeyRing },
  input: CreateUserMfaFactorInput,
): Promise<IResult<CreatedMfaFactor, RequestError>> {
  const { transaction, realm } = step;
  const subjectId = input.userId;
  if ((await countActiveMfaFactors(transaction, { subjectId })) > 0) {
    const recent = assertRecentAuthentication(context);
    if (!recent.isOk) return recent;
  }
  if ((await findPendingMfaFactor(transaction, { subjectId })) !== undefined) {
    return err({ code: "conflict", detail: "Verify or remove the pending authenticator app first." });
  }
  const secret = createTotpSecret();
  const id = createUuidV7();
  const encrypted = encryptSecret({
    keyRing: step.keyRing,
    plaintext: secret,
    associatedData: mfaSecretBindingOf(partitionOf(realm), id),
  });
  if (!encrypted.isOk) return encrypted;
  const factor = await insertMfaFactor(transaction, {
    id,
    subjectId,
    name: input.name.trim(),
    secret: encrypted.value,
    status: "pending",
  });
  if (!factor.isOk) return factor;
  await emitEvent(transaction, {
    type: "platform.mfa_factor.created",
    actor: { type: "user", id: subjectId },
    data: { factorId: factor.value.id },
  });
  const principal = context.principal;
  const email = principal?.type === "user" ? principal.email : "";
  return ok({ factor: factor.value, otpauthUri: toOtpauthUri(context, { email, secret }) });
}
