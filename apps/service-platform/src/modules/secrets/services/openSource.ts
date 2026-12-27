import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IReadSourcePageArgs } from "../interfaces/IReadSourcePageArgs.ts";
import { ROOT_PATH } from "../constants/ROOT_PATH.ts";
import { sourceClientOf } from "./sourceClientOf.ts";

/**
 * Asks a source for its status when somebody opens the folder it backs, so
 * a source that is down or speaks another contract is told apart from an
 * empty one. Not for the pages after the first, nor for the folders inside.
 *
 * @param input - The tenant, the place and the cursor.
 * @returns Nothing, or why the source cannot be used.
 */
export async function openSource(input: IReadSourcePageArgs): Promise<IResult<void, IRequestError>> {
  if (input.after !== undefined || input.place.entryPath !== ROOT_PATH) return ok(undefined);
  const client = sourceClientOf(input.tenant, input.place.source);
  if (!client.isOk) return client;
  const status = await client.value.status({ tenantId: input.tenant.id });
  return status.isOk ? ok(undefined) : status;
}
