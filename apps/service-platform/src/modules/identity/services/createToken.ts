import { createId } from "@funduslabs/core";
import { notFoundError } from "../../../shared/authorization/index.ts";
import { createOpaqueToken, hashToken } from "../../../shared/crypto/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CreatedToken } from "../interfaces/CreatedToken.ts";
import type { CreateTokenInput } from "../interfaces/CreateTokenInput.ts";
import type { TokenCreation } from "../interfaces/TokenCreation.ts";
import { tokenKinds } from "../mappers/tokenKinds.ts";
import { insertToken } from "../repositories/insertToken.ts";
import { holderAllows } from "./holderAllows.ts";
import { holderExists } from "./holderExists.ts";
import { tokenExpiryOf } from "./tokenExpiryOf.ts";
import { tokenRefusalError } from "./tokenRefusalError.ts";

/**
 * Creates a personal access token for the calling user, or an API token
 * for a service account, and emits `platform.token.created`. The secret is random
 * (`randomBytes`), stored only as its hash and returned this once. A holder
 * the caller may not create tokens for, or that does not exist, is `404`;
 * a taken name `409`, a refused expiry `422`.
 */
export async function createToken(context: RequestContext, input: CreateTokenInput): Promise<CreatedToken> {
  const tenantId = requestTenantOf(context).id;
  const { holder } = input;
  if (!(await holderAllows(context, { holder, action: "create" }))) throw notFoundError("The resource");
  const kind = tokenKinds[holder.type];
  const creation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<TokenCreation> => {
      if (!(await holderExists(context, { transaction, holder }))) throw notFoundError("The resource");
      const expiry = tokenExpiryOf(context, input.expiresAt);
      if (expiry.kind !== "accepted") return expiry;
      const secret = `${kind.secretPrefix}${createOpaqueToken()}`;
      const token = await insertToken(transaction, {
        id: createId(kind.idPrefix),
        tokenHash: hashToken(secret),
        principalType: holder.type,
        subjectId: holder.id,
        name: input.name,
        expiresAt: expiry.expiresAt,
      });
      if (token === undefined) return { kind: "name_taken" };
      await emitEvent(transaction, {
        type: "platform.token.created",
        actor: principalActorOf(context),
        data: { tokenId: token.id, principalType: holder.type, principalId: holder.id },
      });
      return { kind: "created", token, secret };
    },
  });
  if (creation.kind !== "created") throw tokenRefusalError(creation);
  return { token: creation.token, secret: creation.secret };
}
