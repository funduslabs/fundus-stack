/**
 * The slots `app-platform` offers itself (ADR G-0016 §7.1). The same
 * list is `PLATFORM_SLOTS` of `@fundusstack/module-sdk`, which the host
 * renders; the service does not depend on the browser package.
 */
export const platformSlots: ReadonlySet<string> = new Set(["platform.home.widgets"]);
