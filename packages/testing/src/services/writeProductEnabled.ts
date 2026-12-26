import {
  writeRelationships,
  type ISpiceDbContext,
  type ISpiceDbError,
} from "@fundusstack/server-sdk/spicedb";
import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IWriteProductEnabledArgs } from "../interfaces/IWriteProductEnabledArgs.ts";

/**
 * Writes or deletes the relationships of an organisation that has the product
 * enabled: its access to the product and the product's service account as a
 * member.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The organisation, the product and whether it is enabled.
 * @returns The outcome of the write.
 */
export function writeProductEnabled(
  context: ISpiceDbContext,
  input: IWriteProductEnabledArgs,
): Promise<IResult<string, ISpiceDbError>> {
  const tenant = { type: "tenant", id: input.tenantId };
  const service = { type: "service_account", id: input.slug };
  const relationships = [
    {
      resource: tenant,
      relation: `enabled_${input.namespace}`,
      subject: { type: "product", id: input.slug },
    },
    { resource: tenant, relation: "member", subject: service },
  ];
  return writeRelationships(context, {
    updates: relationships.map((relationship) => ({
      operation: input.isEnabled ? ("touch" as const) : ("delete" as const),
      relationship,
    })),
  });
}
