import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { flattenMessages } from "./flattenMessages.ts";

/**
 * The messages of one language in a folder of catalogs, by dotted key:
 * `<language>.json`, or every `*.json` in `<language>/` with the file
 * name as the first part of the key (i18next namespaces). Fails when the
 * language has no catalog.
 */
export function readMessageCatalog(directory: string, language: string): Map<string, string> {
  const file = join(directory, `${language}.json`);
  if (existsSync(file)) return flattenMessages(JSON.parse(readFileSync(file, "utf8")));
  const folder = join(directory, language);
  if (!existsSync(folder) || !statSync(folder).isDirectory()) {
    throw new Error(`No message catalog for ${language} in ${directory}.`);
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
  return messages;
}
