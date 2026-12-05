---
"@funduslabs/module-platform": patch
---

Every route of the host is a Storybook story (`pnpm storybook`, port 6008) with the platform API mocked by MSW; a test renders each story with axe and fails for a route without one. The console's start is split into `bootHost` and `HostConsole`, and the screens before the console into `createAuthPage`, so stories boot the same console at any address; `startHost` behaves as before.

The products and licenses page no longer puts `aria-label` on a plain element while it loads.
