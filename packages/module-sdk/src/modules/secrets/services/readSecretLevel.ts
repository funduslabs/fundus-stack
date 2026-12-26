import type { ISecretPickerEntry } from "../../secretControls/interfaces/ISecretPickerEntry.ts";
import type { IReadSecretLevelArgs } from "../interfaces/IReadSecretLevelArgs.ts";
import type { ISourceAnswer } from "../interfaces/ISourceAnswer.ts";
import { answerOfSource } from "./answerOfSource.ts";
import { readSecrets } from "./readSecrets.ts";
import { readSourceEntries } from "./readSourceEntries.ts";
import { sourceLabelOf } from "./sourceLabelOf.ts";
import { toSecretEntries } from "./toSecretEntries.ts";
import { toSourceEntries } from "./toSourceEntries.ts";

/**
 * What is directly at a path: the usable secrets of a folder of the internal
 * store, or what the secret source has there, its folders included.
 *
 * @param args The client, the folder that holds the path, the path and the signal that aborts.
 * @returns The entries of a picker, or the problem of the source; rejects with every other error.
 */
export async function readSecretLevel(
  args: IReadSecretLevelArgs,
): Promise<ISourceAnswer<ISecretPickerEntry>> {
  const { client, folder, path, signal } = args;
  const source = sourceLabelOf(folder);
  if (source.sourceLabel === undefined) {
    const query = { "filter[path]": path, "filter[right]": "use" } as const;
    return { items: toSecretEntries(await readSecrets({ client, query, signal })) };
  }
  const base = folder.attributes.path ?? "/";
  const inner = path.slice(base === "/" ? 0 : base.length);
  const reading = readSourceEntries({
    client,
    folderId: folder.id,
    path: inner === "" ? "/" : inner,
    signal,
  });
  const { items, ...answer } = await answerOfSource(reading);
  return { ...answer, items: toSourceEntries(items, path, source) };
}
