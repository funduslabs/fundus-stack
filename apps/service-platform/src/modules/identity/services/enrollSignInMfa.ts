import { createUuidV7 } from "@fundusstack/core";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { createTotpSecret } from "../../../services/createTotpSecret.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { EnrollMfaInput } from "../interfaces/EnrollMfaInput.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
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
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Adds a pending authenticator app to a sign-in in
 * `mfa_enrollment_required` and returns its `otpauth://` URI once. The
 * app becomes active when `verify-mfa` accepts its first code. Enrolling
 * again (after a reload) replaces the sign-in's pending app, so no
 * pending app is left behind (ADR 0014 §6.4). Emits
 * `platform.mfa_factor.created`, and `platform.mfa_factor.deleted` for a replaced app.
 */
export async function enrollSignInMfa(
  context: RequestContext,
  input: EnrollMfaInput,
): Promise<SignInOutcome> {
  const realm = signInRealmOfHost(context);
  const secret = createTotpSecret();
  const keyRing = await mfaKeyRingOf(context, realm);
  return withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const current = await loadSignIn(transaction, input);
      assertSignInStatus(current, ["mfa_enrollment_required"]);
      const subjectId = current.subjectId ?? "";
      if (current.pendingFactorId !== null) {
        await deleteMfaFactor(transaction, { factorId: current.pendingFactorId });
        await emitEvent(transaction, {
          type: eventTypeOf(realm, "mfa_factor.deleted"),
          actor: { type: "user", id: subjectId },
          data: { factorId: current.pendingFactorId },
        });
      }
      const id = createUuidV7();
      const factor = await insertMfaFactor(transaction, {
        id,
        subjectId,
        name: input.name,
        secret: orThrowHttpError(
          encryptSecret({
            keyRing,
            plaintext: secret,
            associatedData: mfaSecretBindingOf(partitionOf(realm), id),
          }),
        ),
        status: "pending",
      });
      const signIn = await updateSignIn(transaction, {
        signInId: current.id,
        changes: { pendingFactorId: factor.id },
      });
      await emitEvent(transaction, {
        type: eventTypeOf(realm, "mfa_factor.created"),
        actor: { type: "user", id: subjectId },
        data: { factorId: factor.id },
      });
      return { signIn, realm, otpauthUri: toOtpauthUri(context, { email: current.email, secret }) };
    },
  });
}
