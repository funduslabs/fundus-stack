import { type IResult, ok } from "@fundusstack/core";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
import type { WriteRelationshipsInput } from "../interfaces/WriteRelationshipsInput.ts";
import type { ZedTokenResponse } from "../interfaces/ZedTokenResponse.ts";
import { postSpiceDb } from "./postSpiceDb.ts";
import { toApiObject } from "../services/toApiObject.ts";
import { toApiSubject } from "../services/toApiSubject.ts";

/** SpiceDB's name of each update operation. */
const OPERATIONS = {
  touch: "OPERATION_TOUCH",
  create: "OPERATION_CREATE",
  delete: "OPERATION_DELETE",
} as const;

/**
 * Applies relationship changes atomically and returns the ZedToken of the
 * write. Services do not call it directly: they enqueue the write in the
 * outbox (`enqueueRelationshipWrite`), whose dispatcher calls it.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The updates.
 * @returns The ZedToken of the write, or the `SpiceDbError` of the call.
 */
export async function writeRelationships(
  context: SpiceDbContext,
  input: WriteRelationshipsInput,
): Promise<IResult<string, SpiceDbError>> {
  const response = await postSpiceDb<{ readonly writtenAt: ZedTokenResponse }>(context, {
    path: "/v1/relationships/write",
    body: {
      updates: input.updates.map((update) => ({
        operation: OPERATIONS[update.operation],
        relationship: {
          resource: toApiObject(update.relationship.resource),
          relation: update.relationship.relation,
          subject: toApiSubject(update.relationship.subject),
          ...(update.relationship.expiresAt === undefined
            ? {}
            : { optionalExpiresAt: update.relationship.expiresAt }),
        },
      })),
    },
  });
  return response.isOk ? ok(response.value.writtenAt.token) : response;
}
