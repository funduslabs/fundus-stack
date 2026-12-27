import { platformSupport } from "../../../extensionPoints/platformSupport.ts";
import { usePlatformRuntime } from "../../../hooks/usePlatformRuntime.ts";
import { usePlugin } from "../../../hooks/usePlugin.ts";
import type { ISupportTarget } from "../interfaces/ISupportTarget.ts";

/**
 * Where the help of the installation is: with the module that provides it,
 * else behind the contact link, else nowhere.
 *
 * @returns The place, updated when the module arrives or the access of the user changes.
 */
export function useSupportTarget(): ISupportTarget {
  const { contactUrl } = usePlatformRuntime().support;
  const plugin = usePlugin(platformSupport);
  if (plugin !== undefined) return { kind: "module" };
  return contactUrl === undefined ? { kind: "none" } : { kind: "link", url: contactUrl };
}
