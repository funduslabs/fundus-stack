import type { PlatformToast } from "@fundusstack/module-sdk";
import { toast } from "@fundusstack/module-sdk/components";

/**
 * A module's toast in the host's toaster.
 *
 * @param platformToast The toast of the module.
 */
export function showToast({ title, description, tone }: PlatformToast): void {
  const options = description === undefined ? {} : { description };
  if (tone === "success") toast(title, { ...options, variant: "success" });
  else if (tone === "danger") toast(title, { ...options, variant: "error" });
  else if (tone === "warning") toast(title, { ...options, variant: "warning" });
  else if (tone === "info") toast(title, { ...options, variant: "info" });
  else toast(title, options);
}
