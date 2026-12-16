/**
 * Whether the browser runs on an Apple platform, where the shortcut is ⌘K instead of Ctrl+K.
 *
 * @returns `true` on macOS and iOS, `false` elsewhere and outside a browser.
 */
export function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Mac|iPhone|iPad|iPod/u.test(navigator.platform || navigator.userAgent);
}
