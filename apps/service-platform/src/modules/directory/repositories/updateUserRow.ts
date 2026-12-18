import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import { internalError } from "../../../services/internalError.ts";
import type { UpdateUserRowInput } from "../interfaces/UpdateUserRowInput.ts";
import type { User } from "../../../interfaces/User.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * Changes a user of the transaction's tenant, sets `updatedAt` and returns
 * it as stored.
 */
export async function updateUserRow(
  transaction: TenantTransaction,
  input: UpdateUserRowInput,
): Promise<IResult<User, IRequestError>> {
  const [user] = await transaction.database
    .update(directoryUser)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)))
    .returning();
  if (user === undefined) return err(internalError(`User ${input.userId} was not found for the update.`));
  return ok(user);
}
