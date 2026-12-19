import { sql } from "drizzle-orm";
import type { IStoreZedTokenArgs } from "../interfaces/IStoreZedTokenArgs.ts";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { platformSchema } from "../tables/platformSchema.ts";
import { zedTokenTableOf } from "../services/zedTokenTableOf.ts";
import { withTenantTransaction } from "./withTenantTransaction.ts";

/**
 * Stores the ZedToken of an applied relationship write. A membership
 * change raises the tenant's `authz_generation` and becomes the tenant's
 * token, unless the generation moved since it was read, which only a change
 * applied outside the outbox does: then the tenant keeps no token. The
 * resource's row stores the token with the generation it includes, or none
 * when the tenant's moved.
 *
 * @param input - The token, the generation read before the write and what the write belongs to.
 */
export async function storeZedToken(input: IStoreZedTokenArgs): Promise<void> {
  await withTenantTransaction(
    {},
    {
      tenantId: input.tenantId,
      work: async (transaction) => {
        const generation = input.isMembershipChange
          ? await raiseGeneration(transaction, input)
          : input.generation;
        const { resource } = input;
        const table = resource === undefined ? undefined : zedTokenTableOf(resource.type);
        if (resource === undefined || table === undefined) return;
        await transaction.database.execute(sql`
          update ${sql.identifier(platformSchema.schemaName)}.${sql.identifier(table)}
          set zed_token = ${generation === undefined ? null : input.zedToken}, zed_token_generation = ${generation ?? null}
          where tenant_id = ${input.tenantId} and id = ${resource.id}`);
      },
    },
  );
}

/** Raises the tenant's generation; the new one, or none when another change moved it since the write's read. */
async function raiseGeneration(
  transaction: ITenantTransaction,
  input: IStoreZedTokenArgs,
): Promise<number | undefined> {
  const [row] = await transaction.database.execute<{
    readonly generation: number;
    readonly isOwn: boolean;
  }>(sql`
    update ${sql.identifier(platformSchema.schemaName)}.tenancy_tenant
    set authz_generation = authz_generation + 1,
      zed_token = case when authz_generation = ${input.generation} then ${input.zedToken} else null end
    where id = ${input.tenantId}
    returning authz_generation::float8 as "generation", zed_token is not null as "isOwn"`);
  return row?.isOwn === true ? row.generation : undefined;
}
