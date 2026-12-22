import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Whether a URL is one of the integrations inside the cluster that the
 * operator allows sources to have (`secretSources.internalUrls`).
 *
 * @param url - The URL, without a trailing slash.
 * @returns `true` when the platform calls it directly.
 */
export function isInternalSourceUrl(url: string): boolean {
  return usePlatformConfig().secretSources.internalUrls.some(
    (allowed) => allowed.replace(/\/+$/u, "") === url,
  );
}
