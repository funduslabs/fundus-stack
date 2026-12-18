import { createUuidV7, FundusError } from "@fundusstack/core";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { createTotpSecret } from "../../../services/createTotpSecret.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { CreatedMfaFactor } from "../interfaces/CreatedMfaFactor.ts";
import type { CreateUserMfaFactorInput } from "../interfaces/CreateUserMfaFactorInput.ts";
import { toOtpauthUri } from "./toOtpauthUri.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";
import { findPendingMfaFactor } from "../repositories/findPendingMfaFactor.ts";
import { insertMfaFactor } from "../repositories/insertMfaFactor.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";
import { partitionOf } from "../../../services/partitionOf.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Adds a pending authenticator app for the caller and returns its
 * `otpauth://` URI once; `platform.mfa_factor.created`. Only for oneself (`403`
 * otherwise). With an active app the session must be recent (`403`); one
 * pending app at a time (`409`); a blank name is `422`.
 */
export async function createUserMfaFactor(
  context: RequestContext,
  input: CreateUserMfaFactorInput,
): Promise<CreatedMfaFactor> {
  if (input.name.trim() === "") {
    throw new FundusError("validation_failed", "The name must not be blank.", {
      status: 422,
      details: { source: { pointer: "/data/attributes/name" } },
    });
  }
  const secret = createTotpSecret();
  const realm = userRealmOf(context);
  const keyRing = await mfaKeyRingOf(context, realm);
  return withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const subjectId = input.userId;
      if ((await countActiveMfaFactors(transaction, { subjectId })) > 0) assertRecentAuthentication(context);
      if ((await findPendingMfaFactor(transaction, { subjectId })) !== undefined) {
        throw new FundusError("conflict", "Verify or remove the pending authenticator app first.", {
          status: 409,
        });
      }
      const id = createUuidV7();
      const factor = await insertMfaFactor(transaction, {
        id,
        subjectId,
        name: input.name.trim(),
        secret: orThrowHttpError(
          encryptSecret({
            keyRing,
            plaintext: secret,
            associatedData: mfaSecretBindingOf(partitionOf(realm), id),
          }),
        ),
        status: "pending",
      });
      await emitEvent(transaction, {
        type: "platform.mfa_factor.created",
        actor: { type: "user", id: subjectId },
        data: { factorId: factor.id },
      });
      const principal = context.principal;
      const email = principal?.type === "user" ? principal.email : "";
      return { factor, otpauthUri: toOtpauthUri(context, { email, secret }) };
    },
  });
}
