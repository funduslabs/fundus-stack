---
"@fundusstack/module-sdk": patch
---

The default `onError` of `createEventBus`, `createPlatformRuntime` and the host's event stream passes
the error to the page's `reportError` instead of `console.error` (policy § 7.14 (3)). The browser
still shows it in the console, and the page's `error` listeners now get it too.
