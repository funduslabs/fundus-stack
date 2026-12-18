import { type IResult, ok } from "@fundusstack/core";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import { postSpiceDb } from "./postSpiceDb.ts";

/**
 * Replaces the SpiceDB schema. Writing the same schema again changes
 * nothing, so every replica writes it at start.
 *
 * @param context - The connection to SpiceDB.
 * @param schema - The schema text.
 * @returns Nothing, or the `SpiceDbError` of the call.
 */
export async function writeSchema(
  context: ISpiceDbContext,
  schema: string,
): Promise<IResult<void, ISpiceDbError>> {
  const response = await postSpiceDb<unknown>(context, { path: "/v1/schema/write", body: { schema } });
  return response.isOk ? ok(undefined) : response;
}
