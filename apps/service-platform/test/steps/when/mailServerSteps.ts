/**
 * @file Steps that send the requests of a scenario to a replica of its own
 * with another mail server.
 */
import { findFreePort } from "@fundusstack/testing";
import { Given } from "@cucumber/cucumber";
import { startRefusingMailServer } from "../../stubs/startRefusingMailServer.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startService } from "../../support/service/startService.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";

Given(
  "the requests of the scenario go to a replica whose mail server refuses every recipient",
  { timeout: 60_000 },
  async function (this: PlatformWorld) {
    const { environment } = this;
    const mailServer = await startRefusingMailServer();
    this.mailServers.push(mailServer.server);
    const name = `refused-mail-${this.scenarioId}`;
    const replica = await startService({
      name,
      port: await findFreePort(),
      configFile: writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        setting: { path: ["platform", "mail", "smtp"], value: { host: "127.0.0.1", port: mailServer.port } },
      }),
      runDirectory: environment.runDirectory,
      v8CoverageDirectory: environment.v8CoverageDirectory,
    });
    this.replicas.push(replica);
    await waitForReadiness(replica.port);
    this.servicePort = replica.port;
  },
);
