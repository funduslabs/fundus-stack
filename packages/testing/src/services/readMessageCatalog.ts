import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { flattenMessages } from "./flattenMessages.ts";

/**
 * The messages of one language in a folder of catalogs, by dotted key:
 * `<language>.json`, or every `*.json` in `<language>/` with the file
 * name as the first part of the key (i18next namespaces). `not_found`
 * when the language has no catalog.
 *
 * @param directory - The folder that holds the catalogs of every language.
 * @param language - The language code that names the catalog file or folder, e.g. `en`.
 * @returns The texts by dotted key, or `not_found` when the language has no catalog.
 */
export function readMessageCatalog(
  directory: string,
  language: string,
): IResult<Map<string, string>, IError<"not_found">> {
  const file = join(directory, `${language}.json`);
  if (existsSync(file)) return ok(flattenMessages(JSON.parse(readFileSync(file, "utf8"))));
  const folder = join(directory, language);
  if (!existsSync(folder) || !statSync(folder).isDirectory()) {
    return err({ code: "not_found", detail: `No message catalog for ${language} in ${directory}.` });
  }
  const messages = new Map<string, string>();
  for (const name of readdirSync(folder)
    .filter((entry) => entry.endsWith(".json"))
    .toSorted()) {
    const namespace = name.slice(0, -".json".length);
    for (const [key, text] of flattenMessages(
      JSON.parse(readFileSync(join(folder, name), "utf8")),
      namespace,
    )) {
      messages.set(key, text);
    }
  }
  return ok(messages);
}
