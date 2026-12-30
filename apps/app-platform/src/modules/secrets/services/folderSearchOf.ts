import type { ISecretsTab } from "../interfaces/ISecretsTab.ts";

/**
 * The search parameters that open a folder, without those that say nothing new.
 *
 * @param path The path of the folder.
 * @param tab The tab to open.
 * @returns The parameters of `/organization/secrets`.
 */
export function folderSearchOf(path: string, tab: ISecretsTab = "contents"): Record<string, string> {
  return { ...(path === "/" ? {} : { path }), ...(tab === "contents" ? {} : { tab }) };
}
