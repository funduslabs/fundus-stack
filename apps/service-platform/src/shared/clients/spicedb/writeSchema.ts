import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import { postSpiceDb } from "./postSpiceDb.ts";

/**
 * Replaces the SpiceDB schema. Writing the same schema again changes
 * nothing, so every replica writes it at start.
 */
export async function writeSchema(context: SpiceDbContext, schema: string): Promise<void> {
  await postSpiceDb<unknown>(context, { path: "/v1/schema/write", body: { schema } });
}
