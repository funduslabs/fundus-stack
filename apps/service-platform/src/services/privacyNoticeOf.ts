import type { ITenant } from "../interfaces/ITenant.ts";
import type { IPrivacyNotice } from "../interfaces/IPrivacyNotice.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The privacy notice of `platform.privacy` that the mails and the sign-in of
 * a tenant link: of a demo always, of any other tenant and of the operators
 * only with the scope `all`. Only for a demo it says who is responsible.
 *
 * @param tenant - Whether the tenant is a demo; the operators are none.
 * @returns The notice, or `undefined` when nothing is linked.
 */
export function privacyNoticeOf({ isDemo }: Pick<ITenant, "isDemo">): IPrivacyNotice | undefined {
  const { privacy } = usePlatformConfig();
  if (privacy === undefined) return undefined;
  if (isDemo) return { urls: privacy.noticeUrls, controller: privacy.controller };
  return privacy.scope === "all" ? { urls: privacy.noticeUrls } : undefined;
}
