import { Given } from "@cucumber/cucumber";
import type { IFakePlatformWorld } from "../interfaces/IFakePlatformWorld.ts";
import { requireOrganization } from "./requireOrganization.ts";
import { withArity } from "./withArity.ts";

/** The milliseconds of a day. */
const DAY_MS = 86_400_000;

/**
 * The steps that make an organisation a demo, with or without what the
 * platform knows about its hand-over and its people, or let the platform fail
 * to say whether it is one. `defineFakePlatformSteps` registers them.
 */
export function defineDemoSteps(): void {
  Given("the organization {string} is a demo", function (this: IFakePlatformWorld, name: string) {
    this.fakePlatform.setDemoMode({ tenantId: requireOrganization(this, name), mode: "active" });
  });

  Given(
    "the organization {string} is a demo that was handed over {int} day(s) ago and has had {int} person/people",
    withArity(function (
      this: IFakePlatformWorld,
      ...[name, days, peopleCount]: readonly [string, number, number]
    ) {
      this.fakePlatform.setDemoMode({
        tenantId: requireOrganization(this, name),
        mode: "active",
        handedOverAt: new Date(Date.now() - days * DAY_MS),
        peopleCount,
      });
    }, 3),
  );

  Given(
    "the platform does not say whether the organization {string} is a demo",
    function (this: IFakePlatformWorld, name: string) {
      this.fakePlatform.setDemoMode({ tenantId: requireOrganization(this, name), mode: "unknown" });
    },
  );
}
