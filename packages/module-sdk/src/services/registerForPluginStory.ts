import { FundusError } from "@fundusstack/platform-sdk/core";
import { PLATFORM_EXTENSION_POINTS } from "../constants/PLATFORM_EXTENSION_POINTS.ts";
import type { IComponentExtensionPoint } from "../interfaces/IComponentExtensionPoint.ts";
import type { IPluginStoryProps } from "../interfaces/IPluginStoryProps.ts";
import type { ITestPlatform } from "../interfaces/ITestPlatform.ts";
import { createTestPlatform } from "./createTestPlatform.ts";

/**
 * The test platform of a `PluginStory` with the module registered in it. The
 * extension point is offered unless the host or the module itself offers it.
 * @param props The props of the story.
 * @returns The test platform; rejects for a defective module.
 */
export async function registerForPluginStory({
  module,
  extensionPoint,
  name,
  platform,
  props: _props,
  index: _index,
  ...args
}: IPluginStoryProps<IComponentExtensionPoint>): Promise<ITestPlatform> {
  const isOffered =
    PLATFORM_EXTENSION_POINTS.some(({ id }) => id === extensionPoint.id) ||
    (module.extensionPoints ?? []).some(({ id }) => id === extensionPoint.id);
  const test =
    platform ??
    createTestPlatform({
      fetch: (request) => globalThis.fetch(request),
      ...args,
      module: { slug: module.slug, name: name ?? module.slug, version: module.version },
      extensionPoints: [...(args.extensionPoints ?? []), ...(isOffered ? [] : [extensionPoint])],
    });
  const registered = await test.register(module, name === undefined ? {} : { name });
  if (!registered.isOk) throw new FundusError("invalid_config", registered.error.reason);
  return test;
}
