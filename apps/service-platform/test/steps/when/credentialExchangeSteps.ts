/**
 * @file `When` step for the gateway of the scenario's own in front of a stub
 * platform (`Given a gateway in front of a stub platform`).
 */
import { When } from "@cucumber/cucumber";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When(
  "I send {word} {string} through that gateway",
  async function (this: PlatformWorld, method: string, path: string) {
    await sendScenarioRequest(this, { method, path });
  },
);
