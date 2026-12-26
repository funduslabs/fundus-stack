/**
 * @file Steps that run a server command against the scenario's stand-in
 * mail service, or against one that cannot be reached, and that make the
 * stand-in refuse the signature of the platform.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { Given, When } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { standInMailServicePathOf } from "../../support/mail/standInMailServicePathOf.ts";
import { writeMailServiceConfig } from "../../support/mail/writeMailServiceConfig.ts";
import { runServerCommand } from "../../support/service/runServerCommand.ts";

/** Runs a command line with the shared configuration and the mail service at the URL. */
async function runWithMailService(world: PlatformWorld, line: string, url: string): Promise<void> {
  const [command = "", ...args] = interpolate(line, world.values).split(" ");
  world.lastCommand = await runServerCommand({
    command,
    args,
    configFile: writeMailServiceConfig(world, url),
    network: world.environment.network,
  });
}

When(
  "the server command {string} runs against the stand-in mail service",
  { timeout: 30_000 },
  async function (this: PlatformWorld, line: string) {
    const { webhookReceiver } = this.environment;
    await runWithMailService(
      this,
      line,
      `${webhookReceiver.internalUrl}${standInMailServicePathOf(this.scenarioId)}`,
    );
  },
);

When(
  "the server command {string} runs against a mail service that cannot be reached",
  { timeout: 30_000 },
  async function (this: PlatformWorld, line: string) {
    // Nothing listens on port 1 of the receiver, so every connection is refused.
    const url = `${this.environment.webhookReceiver.internalUrl.replace(/:\d+$/u, ":1")}/mail-service`;
    await runWithMailService(this, line, url);
  },
);

Given(
  "the stand-in mail service refuses the signature of the platform",
  async function (this: PlatformWorld) {
    const path = standInMailServicePathOf(this.scenarioId);
    await this.environment.webhookReceiver.respondAt(`${path}/status`, 401);
    await this.environment.webhookReceiver.respondWith(path, 401);
  },
);
