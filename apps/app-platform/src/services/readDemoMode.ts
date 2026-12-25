import type { IDemoModeState } from "@fundusstack/module-sdk/host";
import type { IPlatformClient } from "@fundusstack/platform-sdk";

/**
 * The demo mode of the tenant. A platform that does not say it stops no
 * page: the mode is `unknown` then, the console shows every feature, and the
 * services refuse by themselves what they cannot allow.
 *
 * @param client The client of the platform with the session of the page.
 * @returns The demo mode the page starts with.
 */
export async function readDemoMode(client: Pick<IPlatformClient, "demoMode">): Promise<IDemoModeState> {
  const mode = await client.demoMode.get();
  if (!mode.isOk) return { status: "unknown" };
  const { isActive, offFeatures, contactUrl, isContactReported } = mode.value;
  return isActive ? { status: "active", offFeatures, contactUrl, isContactReported } : { status: "inactive" };
}
