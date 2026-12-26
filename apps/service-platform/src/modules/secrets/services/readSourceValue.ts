import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ISourcePlace } from "../interfaces/ISourcePlace.ts";
import { pathInSourceOf } from "./pathInSourceOf.ts";
import { sourceClientOf } from "./sourceClientOf.ts";

/**
 * Reads one value from a source now, past the cache, for a person who wants
 * to see it.
 *
 * @param tenant - The tenant.
 * @param place - Where the secret is.
 * @param name - Its name.
 * @returns The value, or why the source gives none.
 */
export async function readSourceValue(
  tenant: ITenant,
  place: ISourcePlace,
  name: string,
): Promise<IResult<string, IRequestError>> {
  const client = sourceClientOf(tenant, place.source);
  if (!client.isOk) return client;
  const path = pathInSourceOf(place.folder.sourcePath, place.entryPath);
  const results = await client.value.resolve([{ path, name }], { tenantId: tenant.id });
  if (!results.isOk) return results;
  const [result] = results.value;
  if (result !== undefined && "value" in result) return ok(result.value);
  return err(
    result?.error ?? { code: "secret_source_rejected", detail: "The secret source gave no answer." },
  );
}
