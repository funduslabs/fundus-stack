import { createId } from "@funduslabs/core";
import { encryptSecret } from "@funduslabs/secrets";
import { createTotpSecret } from "../../../shared/crypto/index.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { EnrollMfaInput } from "../interfaces/EnrollMfaInput.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import { toOtpauthUri } from "../mappers/toOtpauthUri.ts";
import { insertMfaFactor } from "../repositories/insertMfaFactor.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { assertSignInStatus } from "./assertSignInStatus.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";
import { partitionOf } from "./partitionOf.ts";
import { signInRealmOfId } from "./signInRealmOfId.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Adds a pending authenticator app to a sign-in in
 * `mfa_enrollment_required` and returns its `otpauth://` URI once. The
 * app becomes active when `verify-mfa` accepts its first code. Emits
 * `mfa_factor.created`.
 */
export async function enrollSignInMfa(
  context: RequestContext,
  input: EnrollMfaInput,
): Promise<SignInOutcome> {
  const realm = signInRealmOfId(context, input.signInId);
  const secret = createTotpSecret();
  return withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const current = await loadSignIn(transaction, input);
      assertSignInStatus(current, ["mfa_enrollment_required"]);
      const subjectId = current.subjectId ?? "";
      const id = createId("mfa");
      const factor = await insertMfaFactor(transaction, {
        id,
        subjectId,
        name: input.name,
        secret: encryptSecret({
          keyRing: context.config.mfa.encryptionKeys,
          plaintext: secret,
          associatedData: mfaSecretBindingOf(partitionOf(realm), id),
        }),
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
