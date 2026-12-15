import { fieldOf } from "./fieldOf.ts";
import { hasBrand } from "./hasBrand.ts";
import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";

/**
 * The module configuration with the range of platform versions the build
 * preset would set, `^<major>.<minor>` of `platformVersion`, if it has none
 * yet. The copy keeps the brand of `defineModule`, as the preset's does.
 * @param module The module configuration, from its source without a build; anything else is returned as it is.
 * @param platformVersion The version of the platform.
 * @returns The configuration with `platform`.
 */
export function withPlatformRange(module: unknown, platformVersion: string): unknown {
  if (!hasBrand(module, SDK_BRANDS.module) || fieldOf(module, "platform") !== undefined) return module;
  const [major, minor] = platformVersion.split(".");
  const platform = `^${major ?? "0"}.${minor ?? "0"}`;
  return Object.freeze(Object.setPrototypeOf({ ...module, platform }, SDK_BRANDS.module));
}
