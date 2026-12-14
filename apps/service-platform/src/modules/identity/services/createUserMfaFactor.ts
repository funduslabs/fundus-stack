import { createUuidV7, FundusError } from "@funduslabs/core";
import { encryptSecret } from "@funduslabs/secrets";
import { createTotpSecret } from "../../../shared/crypto/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import type { CreatedMfaFactor } from "../interfaces/CreatedMfaFactor.ts";
import type { CreateUserMfaFactorInput } from "../interfaces/CreateUserMfaFactorInput.ts";
import { toOtpauthUri } from "../mappers/toOtpauthUri.ts";
import { countActiveMfaFactors } from "../repositories/countActiveMfaFactors.ts";
import { findPendingMfaFactor } from "../repositories/findPendingMfaFactor.ts";
import { insertMfaFactor } from "../repositories/insertMfaFactor.ts";
import { assertOwnUser } from "./assertOwnUser.ts";
import { assertRecentAuthentication } from "./assertRecentAuthentication.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { mfaSecretBindingOf } from "./mfaSecretBindingOf.ts";
import { partitionOf } from "./partitionOf.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Adds a pending authenticator app for the caller and returns its
 * `otpauth://` URI once; `platform.mfa_factor.created`. Only for oneself (`404`
 * otherwise). With an active app the session must be recent (`403`); one
 * pending app at a time (`409`); a blank name is `422`.
 */
export async function createUserMfaFactor(
  context: RequestContext,
  input: CreateUserMfaFactorInput,
): Promise<CreatedMfaFactor> {
  assertOwnUser(context, input);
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
        secret: encryptSecret({
          keyRing,
          plaintext: secret,
          associatedData: mfaSecretBindingOf(partitionOf(realm), id),
        }),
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
