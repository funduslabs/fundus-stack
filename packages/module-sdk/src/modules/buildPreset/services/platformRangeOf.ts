import { MODULE_SDK_PACKAGE } from "../constants/MODULE_SDK_PACKAGE.ts";
import { installedVersion } from "./installedVersion.ts";

/**
 * The range of platform versions a module supports: `^<major>.<minor>` of the
 * installed module SDK, which is released in one version with the platform.
 * @param root The project root of the module.
 * @returns The range, `^3.2` for the module SDK `3.2.1`.
 */
export function platformRangeOf(root: string): string {
  const version = installedVersion(root, MODULE_SDK_PACKAGE);
  if (version === undefined) {
    throw new Error(`A module must install ${MODULE_SDK_PACKAGE}; it sets the platform range.`);
  }
  const [major, minor] = version.split(".");
  return `^${major ?? "0"}.${minor ?? "0"}`;
}
