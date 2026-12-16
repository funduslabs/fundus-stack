import { isApplePlatform } from "./isApplePlatform.ts";

/**
 * The keys that open the command menu on this platform.
 *
 * @returns `["⌘", "K"]` on Apple platforms, `["Ctrl", "K"]` elsewhere.
 */
export function commandMenuShortcutKeys(): readonly string[] {
  return isApplePlatform() ? ["⌘", "K"] : ["Ctrl", "K"];
}
