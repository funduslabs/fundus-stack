import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ISecretEntry } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { SOURCE_SCAN_PAGES } from "../constants/SOURCE_SCAN_PAGES.ts";
import type { IReadSourcePageArgs } from "../interfaces/IReadSourcePageArgs.ts";
import { readSourcePage } from "./readSourcePage.ts";

/**
 * Finds secrets of a source by name. The contract has no such filter, and
 * asking for the values would read what nobody asked to see, so the
 * platform reads the names of the folder until it has them all.
 *
 * @param input - The tenant and the place.
 * @param names - The names.
 * @returns The secrets that exist, or why the source gives no answer.
 */
export async function findSourceSecrets(
  input: Pick<IReadSourcePageArgs, "tenant" | "place">,
  names: readonly string[],
): Promise<IResult<ISecretEntry[], IRequestError>> {
  const wanted = new Set(names);
  const found: ISecretEntry[] = [];
  let after: string | undefined;
  for (let page = 0; page < SOURCE_SCAN_PAGES; page += 1) {
    const read = await readSourcePage({ ...input, size: 200, after });
    if (!read.isOk) return read;
    found.push(...read.value.entries.filter(({ kind, name }) => kind === "secret" && wanted.has(name)));
    after = read.value.next;
    if (after === undefined || found.length >= wanted.size) return ok(found);
  }
  return err({
    code: "secret_source_rejected",
    detail: "The folder of the source has too many entries to look up a name.",
  });
}
