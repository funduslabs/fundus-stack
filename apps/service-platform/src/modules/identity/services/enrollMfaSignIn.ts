import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { createTotpSecret } from "../../../services/createTotpSecret.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IEnrollMfaSignInArgs } from "../interfaces/IEnrollMfaSignInArgs.ts";
import type { IRealmTransactionStep } from "../interfaces/IRealmTransactionStep.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import { toOtpauthUri } from "./toOtpauthUri.ts";
import { deleteMfaFactor } from "../repositories/deleteMfaFactor.ts";
import { insertMfaFactor } from "../repositories/insertMfaFactor.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";
import { partitionOf } from "../../../services/partitionOf.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Adds a pending authenticator app to a sign-in in
 * `mfa_enrollment_required` and returns its `otpauth://` URI once. The
 * app becomes active when `verify-mfa` accepts its first code. Enrolling
 * again (after a reload) replaces the sign-in's pending app, so no
 * pending app is left behind. Emits
 * `platform.mfa_factor.created`, and `platform.mfa_factor.deleted` for a replaced app.
 *
 * @param context - The context of the request.
 * @param input - The sign-in, the secret of the interaction cookie and the name of the app.
 * @returns The outcome with the `otpauth://` URI, or why it was refused.
 */
export async function enrollMfaSignIn(
  context: IRequestContext,
  input: IEnrollMfaSignInArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const realm = signInRealmOfHost(context);
  if (!realm.isOk) return realm;
  const ring = await mfaKeyRingOf(realm.value);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const step = { transaction, realm: realm.value, keyRing };
      const current = await loadSignIn(transaction, input);
      if (!current.isOk) return current;
      const status = assertSignInStatus(current.value, ["mfa_enrollment_required"]);
      if (!status.isOk) return status;
      await dropPendingFactor(step, current.value);
      const secret = createTotpSecret();
      const signIn = await addPendingFactor(step, { signIn: current.value, name: input.name, secret });
      if (!signIn.isOk) return signIn;
      const otpauthUri = toOtpauthUri({ email: current.value.email ?? "", secret });
      return ok({ signIn: signIn.value, realm: realm.value, otpauthUri });
    },
  });
}

/** Deletes the app an earlier enrolment of the sign-in left pending. */
async function dropPendingFactor(step: IRealmTransactionStep, signIn: ISignIn): Promise<void> {
  if (signIn.pendingFactorId === null) return;
  await deleteMfaFactor(step.transaction, { factorId: signIn.pendingFactorId });
  await emitEvent(step.transaction, {
    type: eventTypeOf(step.realm, "mfa_factor.deleted"),
    actor: { type: "user", id: signIn.subjectId ?? "" },
    data: { factorId: signIn.pendingFactorId },
  });
}

/** Stores a new pending app with its encrypted secret and links it to the sign-in. */
async function addPendingFactor(
  step: IRealmTransactionStep & { readonly keyRing: IKeyRing },
  input: { readonly signIn: ISignIn; readonly name: string; readonly secret: string },
): Promise<IResult<ISignIn, IRequestError>> {
  const subjectId = input.signIn.subjectId ?? "";
  const id = createUuidV7();
  const secret = encryptSecret({
    keyRing: step.keyRing,
    plaintext: input.secret,
    associatedData: mfaSecretBindingOf(partitionOf(step.realm), id),
  });
  if (!secret.isOk) return secret;
  const factor = await insertMfaFactor(step.transaction, {
    id,
    subjectId,
    name: input.name,
    secret: secret.value,
    status: "pending",
  });
  if (!factor.isOk) return factor;
  const signIn = await updateSignIn(step.transaction, {
    signInId: input.signIn.id,
    changes: { pendingFactorId: factor.value.id },
  });
  if (!signIn.isOk) return signIn;
  await emitEvent(step.transaction, {
    type: eventTypeOf(step.realm, "mfa_factor.created"),
    actor: { type: "user", id: subjectId },
    data: { factorId: factor.value.id },
  });
  return signIn;
}
