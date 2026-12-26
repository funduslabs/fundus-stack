import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IPseudonymKey } from "../interfaces/IPseudonymKey.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { storedKeyOf } from "../services/storedKeyOf.ts";

/**
 * The key of the tenant's current version, generated on first use. Only a
 * tenant without any mapping row gets a new key: rows without their key mean
 * it was never imported or got lost, and a new one would not fit them.
 *
 * @param context - The tables and tenant keys of the pseudonymization.
 * @param input - The tenant transaction, the tenant and its current key version.
 * @returns The key bytes, or the error of the key store or of a missing key.
 */
export async function currentKeyOf(
  context: IPseudonymizerContext,
  input: IPseudonymKey,
): Promise<IResult<Uint8Array, IError>> {
  const key = await context.keys.keyOf(input);
  if (!key.isOk) return key;
  if (key.value !== undefined) return ok(key.value);
  const [row] = await input.sql.query(`select 1 from ${context.names.mapping} where tenant_id = $1 limit 1`, [
    input.tenantId,
  ]);
  if (row === undefined) return context.keys.createKey(input);
  // A first use may have committed meanwhile: its key is committed with its rows.
  return storedKeyOf(context, input);
}
