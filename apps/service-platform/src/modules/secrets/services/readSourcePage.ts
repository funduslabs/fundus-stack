import type { IResult } from "@fundusstack/platform-sdk/core";
import type { ISecretEntryPage } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IReadSourcePageArgs } from "../interfaces/IReadSourcePageArgs.ts";
import { pathInSourceOf } from "./pathInSourceOf.ts";
import { sourceClientOf } from "./sourceClientOf.ts";

/**
 * Asks a source for one page of what is directly at a place.
 *
 * @param input - The tenant, the place, the size and the cursor.
 * @returns The page, or why the source gives none.
 */
export async function readSourcePage(
  input: IReadSourcePageArgs,
): Promise<IResult<ISecretEntryPage, IRequestError>> {
  const { tenant, place, size, after } = input;
  const client = sourceClientOf(tenant, place.source);
  if (!client.isOk) return client;
  const path = pathInSourceOf(place.folder.sourcePath, place.entryPath);
  return client.value.listSecretEntries(
    { path, size, ...(after === undefined ? {} : { after }) },
    { tenantId: tenant.id },
  );
}
