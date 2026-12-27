import { attemptSync } from "@fundusstack/platform-sdk/core";

/**
 * Where a URL leads, for display: the host of a web address, and scheme
 * and host of anything else, so a private-use scheme of a native app
 * (`com.example.app://example.com/…`) is not mistaken for a web site.
 *
 * @param uri The URL, e.g. a redirect URI.
 * @returns The host to show; the URL itself when it cannot be read.
 */
export function hostOf(uri: string): string {
  const url = attemptSync(() => new URL(uri));
  if (!url.isOk) return uri;
  const { protocol, host } = url.value;
  return protocol === "https:" || protocol === "http:" ? host : `${protocol}//${host}`;
}
