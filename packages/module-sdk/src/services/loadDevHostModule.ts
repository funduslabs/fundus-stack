import { SDK_VERSION } from "../constants/SDK_VERSION.ts";
import type { IDevHostProps } from "../interfaces/IDevHostProps.ts";
import type { ILoadedDevHostModule } from "../interfaces/ILoadedDevHostModule.ts";
import { createTestPlatform } from "./createTestPlatform.ts";
import { fieldOfModule } from "./fieldOfModule.ts";
import { foreignExtensionPointsOf } from "./foreignExtensionPointsOf.ts";
import { readDevHostSettings } from "./readDevHostSettings.ts";

/**
 * Loads the module of the development host and checks it as `app-platform`
 * does, in a test platform with the developer's settings, offering the
 * extension points of others the module has plugins for. It never rejects.
 * @param props The slug and the `load` of the module.
 * @returns The test platform, and the module or why it is not usable.
 */
export async function loadDevHostModule({ slug, load }: IDevHostProps): Promise<ILoadedDevHostModule> {
  let exported: unknown;
  let error: string | undefined;
  try {
    exported = fieldOfModule(await load(), "default");
  } catch (loadError) {
    error = `${slug} could not be loaded: ${String(loadError)}`;
  }
  const version = fieldOfModule(exported, "version");
  const extensionPoints = foreignExtensionPointsOf(exported);
  const test = createTestPlatform({
    ...readDevHostSettings(slug),
    module: { slug, name: slug, version: typeof version === "string" ? version : "0.0.0" },
    platformVersion: SDK_VERSION,
    extensionPoints,
    fetch: (request) => globalThis.fetch(request),
  });
  if (error !== undefined) return { slug, test, error, extensionPoints };
  const registered = await test.register(exported, { name: slug });
  return registered.isOk
    ? { slug, test, module: registered.value, extensionPoints }
    : { slug, test, error: registered.error.reason, extensionPoints };
}
