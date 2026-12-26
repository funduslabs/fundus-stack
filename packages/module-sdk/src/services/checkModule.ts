import { err, ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { ICheckedModule } from "../interfaces/ICheckedModule.ts";
import type { ICheckModuleArgs } from "../interfaces/ICheckModuleArgs.ts";
import type { IModule } from "../interfaces/IModule.ts";
import { checkModuleFields } from "./checkModuleFields.ts";
import { evaluateIsEnabled } from "./evaluateIsEnabled.ts";
import { satisfiesRange } from "./satisfiesRange.ts";
import { validateMeta } from "./validateMeta.ts";

/**
 * Runs every check of the host whose failure makes a module defective: the
 * export is a module configuration with valid fields, its slug is the
 * registered one, the platform version is in its range, its extension
 * points start with its slug and are unique, the `meta` of every plugin fits
 * the schema of its extension point, and `isEnabled` does not throw.
 * @param args The export, the registered slug, the platform version and the user.
 * @returns The checked module, or why it is defective.
 */
export async function checkModule({
  module,
  slug,
  platformVersion,
  context,
}: ICheckModuleArgs): Promise<IResult<ICheckedModule, string>> {
  if (!isValidModule(module)) return err(checkModuleFields(module) ?? "the module is not valid");
  if (module.slug !== slug) return err(`the slug ${module.slug} is not the registered slug ${slug}`);
  if (!satisfiesRange(platformVersion, module.platform)) {
    return err(`the platform ${platformVersion} is not in the range ${module.platform} of the module`);
  }
  const offered = checkOfferedExtensionPoints(module);
  if (offered !== undefined) return err(offered);
  const metas: unknown[] = [];
  for (const plugin of module.plugins ?? []) {
    const meta = await validateMeta(plugin);
    if (!meta.isOk) return err(meta.error);
    metas.push(meta.value);
  }
  const flags = evaluateIsEnabled(module, context);
  if (!flags.isOk) return err(flags.error);
  return ok({ module, metas, flags: flags.value });
}

/** Whether `value` is a module configuration with valid fields, the platform range included. */
function isValidModule(value: unknown): value is IModule & { readonly platform: string } {
  return checkModuleFields(value) === undefined;
}

/** Why the extension points of a module do not start with its slug or are not unique. */
function checkOfferedExtensionPoints({ slug, extensionPoints = [] }: IModule): string | undefined {
  const seen = new Set<string>();
  for (const { id, version } of extensionPoints) {
    if (!id.startsWith(`${slug}.`)) return `the extension point ${id} does not start with ${slug}.`;
    if (seen.has(`${id}@${version}`))
      return `the extension point ${id} in version ${version} is offered twice`;
    seen.add(`${id}@${version}`);
  }
  return undefined;
}
