import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import type { IPlugin } from "../interfaces/IPlugin.ts";
import { validateMeta } from "./validateMeta.ts";

/**
 * Checks a plugin against the definition the owner of its extension point
 * offers, not against the copy bundled in the plugin's module: the same kind
 * and `isMultiple`, and `meta` that fits the owner's schema.
 * @param plugin The plugin.
 * @param owner The owner's definition of the same id and version.
 * @returns The `meta` validated by the owner's schema, or why the plugin is ignored.
 */
export async function checkAgainstOwner(
  plugin: IPlugin,
  owner: IExtensionPoint,
): Promise<IResult<unknown, string>> {
  const { id, version, kind, isMultiple } = plugin.extensionPoint;
  if (kind !== owner.kind || isMultiple !== owner.isMultiple) {
    return err(
      `a plugin of version ${version} of ${id} was built for kind ${kind}${isMultiple ? ", several plugins" : ", one plugin"}; the owner offers kind ${owner.kind}${owner.isMultiple ? ", several plugins" : ", one plugin"}`,
    );
  }
  return validateMeta({ ...plugin, extensionPoint: owner });
}
