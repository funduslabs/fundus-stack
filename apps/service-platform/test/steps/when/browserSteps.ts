/**
 * @file `When` steps that open the host `module-platform` in a principal's
 * browser (jsdom) on a tenant origin, as the service serves it.
 */
import { interpolate } from "@funduslabs/testing";
import { When } from "@cucumber/cucumber";
import { openHostPage } from "../../support/browser/openHostPage.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When(
  "{string} opens {string} of tenant {string} in the browser",
  { timeout: 30_000 },
  async function (this: PlatformWorld, principal: string, path: string, tenant: string) {
    await openHostPage(this, { principal, tenant, path: interpolate(path, this.values) });
  },
);

When(
  "I open {string} of tenant {string} in the browser",
  { timeout: 30_000 },
  async function (this: PlatformWorld, path: string, tenant: string) {
    await openHostPage(this, { tenant, path: interpolate(path, this.values) });
  },
);
