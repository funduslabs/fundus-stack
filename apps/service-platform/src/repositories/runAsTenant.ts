import { formatTraceparent, toHttpError } from "@fundusstack/server-sdk/http";
import { sql } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { phaseChangeOf } from "./phaseChangeOf.ts";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import type { IRunAsTenantArgs } from "../interfaces/IRunAsTenantArgs.ts";
import { TENANT_ID_SETTING } from "../constants/TENANT_ID_SETTING.ts";
import { useOpenTransactions } from "../clients/useOpenTransactions.ts";
import { useExchangeRefusals } from "../clients/useExchangeRefusals.ts";
import { usePlatformOutbox } from "../clients/usePlatformOutbox.ts";

/**
 * Runs the work of one tenant in a transaction that is already open, as
 * `withTenantTransaction` does in one of its own: row-level security admits
 * only that tenant's rows until the next call for another tenant or the end
 * of the transaction. For a background job that does the work of several
 * tenants in one transaction or with a connection of its own.
 *
 * @param context - The span whose `traceparent` the events carry, absent outside a trace.
 * @param input - The open transaction, the tenant and its work.
 * @returns What the work returns; the caller commits it.
 */
export async function runAsTenant<TResult>(
  context: IDatabaseContext,
  input: IRunAsTenantArgs<TResult>,
): Promise<TResult> {
  const { database } = input;
  await database.execute(sql`select set_config(${TENANT_ID_SETTING}, ${input.tenantId}, true)`);
  const revokedCredentialHashes: string[] = [];
  const transaction: ITenantTransaction = {
    tenantId: input.tenantId,
    database,
    outbox: usePlatformOutbox(),
    recordRevokedCredentials: (hashes) => {
      revokedCredentialHashes.push(...hashes);
    },
    ...(context.trace === undefined ? {} : { traceparent: formatTraceparent(context.trace) }),
  };
  const changed = await phaseChangeOf(context, transaction);
  if (changed !== undefined) return Promise.reject(toHttpError(changed));
  const result = await useOpenTransactions().run(input.tenantId, () => input.work(transaction));
  if (revokedCredentialHashes.length > 0) await useExchangeRefusals()(revokedCredentialHashes);
  return result;
}
