import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { formatSecretUri } from "@fundusstack/platform-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IRevealedSourceSecret } from "../interfaces/IRevealedSourceSecret.ts";
import type { IRevealSourceSecretArgs } from "../interfaces/IRevealSourceSecretArgs.ts";
import { assertPersonCalls } from "./assertPersonCalls.ts";
import { entryIdOf } from "./entryIdOf.ts";
import { hmacKeyOf } from "./hmacKeyOf.ts";
import { pathInStoreOf } from "./pathInStoreOf.ts";
import { readPermittedSourceFolder } from "./readPermittedSourceFolder.ts";
import { readSourceValue } from "./readSourceValue.ts";
import { valueHmacOf } from "./valueHmacOf.ts";

/**
 * Reads the value of a secret of a source for a person with `reveal` on the
 * folder the source backs, and emits `platform.secret.revealed` before the
 * value leaves, as for a secret of the internal store.
 *
 * @param context - The context of the request.
 * @param input - The folder, and the path and name in it.
 * @returns The folder with the value, or why it is not shown.
 */
export async function revealSourceSecret(
  context: IRequestContext,
  input: IRevealSourceSecretArgs,
): Promise<IResult<IRevealedSourceSecret, IRequestError>> {
  const person = assertPersonCalls(context);
  if (!person.isOk) return person;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const found = await readPermittedSourceFolder(context, { ...input, permission: "reveal" });
  if (!found.isOk) return found;
  const { folder } = found.value;
  const { entryPath, name } = input;
  const key = await hmacKeyOf(context, folder.tenantId);
  if (!key.isOk) return key;
  const value = await readSourceValue(tenant.value, { ...found.value, entryPath }, name);
  if (!value.isOk) return value;
  const secretId = entryIdOf({ origin: folder, entryPath, name, kind: "secret" });
  return runTenantTransaction(context, {
    tenantId: folder.tenantId,
    work: async (transaction): Promise<IResult<IRevealedSourceSecret, IRequestError>> => {
      await emitEvent(transaction, {
        type: "platform.secret.revealed",
        actor: principalActorOf(context),
        data: {
          secretId,
          secretFolderId: folder.id,
          reference: formatSecretUri({ folder: pathInStoreOf(folder.path, entryPath), name }),
          valueHmac: valueHmacOf({ key: key.value, secretId, plaintext: value.value }),
        },
      });
      return ok({ folder, value: value.value });
    },
  });
}
