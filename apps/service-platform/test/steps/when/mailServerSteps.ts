/**
 * @file Steps that send the requests of a scenario to a replica of its own
 * with another mail server.
 */
import { Given } from "@cucumber/cucumber";
import { startRefusingMailServer } from "../../stubs/startRefusingMailServer.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";

Given(
  "the requests of the scenario go to a replica whose mail server refuses every recipient",
  { timeout: 60_000 },
  async function (this: PlatformWorld) {
    const mailServer = await startRefusingMailServer();
    this.mailServers.push(mailServer.server);
    await startReplicaBehindGateway(this, {
      name: `refused-mail-${this.scenarioId}`,
      config: {
        settings: [
          { path: ["platform", "mail", "smtp"], value: { host: mailServer.host, port: mailServer.port } },
        ],
      },
    });
  },
);
