import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IActivatedMfaFactor } from "../interfaces/IActivatedMfaFactor.ts";
import type { IVerifyUserMfaFactorArgs } from "../interfaces/IVerifyUserMfaFactorArgs.ts";
import { lockMfaFactor } from "../repositories/lockMfaFactor.ts";
import { activateMfaFactor } from "./activateMfaFactor.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { wrongCodeError } from "./wrongCodeError.ts";

/**
 * Activates one of the caller's pending authenticator apps with its first
 * code and returns its recovery codes once. An app of someone else or an
 * unknown one is `404`, an active one `409`, a wrong code `422`.
 *
 * @param context - The context of the request.
 * @param input - The user, the app and the code.
 * @returns The active app with its recovery codes, or why it was not activated.
 */
export async function verifyUserMfaFactor(
  context: IRequestContext,
  input: IVerifyUserMfaFactorArgs,
): Promise<IResult<IActivatedMfaFactor, IRequestError>> {
  const realm = userRealmOf(context);
  if (!realm.isOk) return realm;
  const ring = await mfaKeyRingOf(realm.value);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  return runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const factor = await lockMfaFactor(transaction, { subjectId: input.userId, factorId: input.factorId });
      if (factor === undefined) return err(notFoundError("The authenticator app"));
      if (factor.status === "active") {
        return err({ code: "conflict", detail: "The authenticator app is active already." });
      }
      const activated = await activateMfaFactor(context, {
        transaction,
        realm: realm.value,
        factor,
        code: input.code,
        keyRing,
      });
      if (!activated.isOk) return activated;
      if (activated.value === undefined) return err(wrongCodeError("/data/attributes/code"));
      return ok(activated.value);
    },
  });
}
