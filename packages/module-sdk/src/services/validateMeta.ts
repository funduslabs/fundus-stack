import { err, ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { IPlugin } from "../interfaces/IPlugin.ts";

/**
 * Validates the `meta` of a plugin with the schema of its extension point.
 * @param plugin The plugin.
 * @returns The validated `meta` (the output of the schema), or why it does not fit.
 */
export async function validateMeta(plugin: IPlugin): Promise<IResult<unknown, string>> {
  const { extensionPoint, meta } = plugin;
  if (extensionPoint.meta === undefined) return ok(meta);
  try {
    const result = await extensionPoint.meta["~standard"].validate(meta);
    if (result.issues === undefined) return ok(result.value);
    const issues = result.issues.map((issue) => issue.message).join("; ");
    return err(`the meta of a plugin of ${extensionPoint.id} does not fit its schema: ${issues}`);
  } catch (error) {
    return err(`the schema of ${extensionPoint.id} failed on the meta of a plugin: ${String(error)}`);
  }
}
