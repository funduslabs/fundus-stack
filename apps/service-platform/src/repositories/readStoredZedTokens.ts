import { sql } from "drizzle-orm";
import type { IReadStoredZedTokensArgs } from "../interfaces/IReadStoredZedTokensArgs.ts";
import type { IStoredZedTokens } from "../interfaces/IStoredZedTokens.ts";
import { platformSchema } from "../tables/platformSchema.ts";
import { withTenantTransaction } from "./withTenantTransaction.ts";

/**
 * The ZedTokens a check of a resource can use: the resource's own while it
 * was stored with the tenant's current `authz_generation`, and the
 * tenant's, the token of its last membership change.
 *
 * @param input - The tenant, the resource and the table that stores its token.
 * @returns The usable tokens; none for a resource or tenant without one.
 */
export async function readStoredZedTokens(input: IReadStoredZedTokensArgs): Promise<IStoredZedTokens> {
  const { tenantId } = input;
  return withTenantTransaction(
    {},
    {
      tenantId,
      work: async (transaction) => {
        const [row] = await transaction.database.execute<{
          readonly resourceToken: string | null;
          readonly tenantToken: string | null;
        }>(sql`
          select
            (select resource.zed_token from ${sql.identifier(platformSchema.schemaName)}.${sql.identifier(input.table)} resource
              where resource.tenant_id = tenant.id and resource.id = ${input.resource.id}
                and resource.zed_token_generation = tenant.authz_generation) as "resourceToken",
            tenant.zed_token as "tenantToken"
          from ${sql.identifier(platformSchema.schemaName)}.tenancy_tenant tenant
          where tenant.id = ${tenantId}`);
        const resourceToken = row?.resourceToken ?? undefined;
        const tenantToken = row?.tenantToken ?? undefined;
        return {
          ...(resourceToken === undefined ? {} : { resourceToken }),
          ...(tenantToken === undefined ? {} : { tenantToken }),
        };
      },
    },
  );
}
