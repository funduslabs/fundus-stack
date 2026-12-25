/**
 * @file Steps that send the requests of a scenario to a replica whose mails
 * go through the queue to a mail service, and that set how the scenario's
 * stand-in mail service at the webhook receiver answers (policy 06 § 6.3 (10)).
 */
import { type DataTable, Given, When } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { standInMailServicePathOf } from "../../support/mail/standInMailServicePathOf.ts";
import { startReplicaWithMailService } from "../../support/mail/startReplicaWithMailService.ts";

/** Where the replica's `POST /mails` goes at the webhook receiver. */
function mailsPathOf(world: PlatformWorld): string {
  return `${standInMailServicePathOf(world.scenarioId)}/mails`;
}

Given(
  "the requests of the scenario go to a replica whose mails go to the stand-in mail service",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    await startReplicaWithMailService(this);
  },
);

Given(
  "the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the durations:",
  { timeout: 90_000 },
  async function (this: PlatformWorld, table: DataTable) {
    await startReplicaWithMailService(this, { durations: table.rowsHash() });
  },
);

Given(
  "the requests of the scenario go to a replica whose mails go to the stand-in mail service, with the settings:",
  { timeout: 90_000 },
  async function (this: PlatformWorld, table: DataTable) {
    const settings = Object.entries(table.rowsHash()).map(([path, value]) => [
      path,
      /^\d+$/u.test(value) ? Number(value) : value,
    ]);
    await startReplicaWithMailService(this, { settings: Object.fromEntries(settings) });
  },
);

Given(
  "the requests of the scenario go to a replica whose mail service cannot be reached",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    // Nothing listens on port 1 of the receiver, so every connection is refused.
    const url = `${this.environment.webhookReceiver.internalUrl.replace(/:\d+$/u, ":1")}/mail-service`;
    // The shared replicas, which claim the scenario's mails as well, find its stand-in unreachable too.
    await this.environment.webhookReceiver.respondWith(standInMailServicePathOf(this.scenarioId), 0);
    await startReplicaWithMailService(this, { url });
  },
);

When(
  "another replica whose mails go to the stand-in mail service starts",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    await startReplicaWithMailService(this);
  },
);

When("the stand-in mail service answers {int}", async function (this: PlatformWorld, status: number) {
  await this.environment.webhookReceiver.respondWith(standInMailServicePathOf(this.scenarioId), status);
  // Posts from now on get the new answer; `takes that mail` waits for one.
  this.values.set("mailAnswerSince", String(Date.now()));
});

When(
  "the stand-in mail service answers {int} with Retry-After {int}",
  async function (this: PlatformWorld, status: number, seconds: number) {
    await this.environment.webhookReceiver.respondWith(standInMailServicePathOf(this.scenarioId), status, {
      "retry-after": String(seconds),
    });
  },
);

When("the stand-in mail service holds its answers", async function (this: PlatformWorld) {
  await this.environment.webhookReceiver.holdAt(mailsPathOf(this));
});

When(
  "the stand-in mail service answers the held mails with {int}",
  async function (this: PlatformWorld, status: number) {
    await this.environment.webhookReceiver.answerHeld(mailsPathOf(this), status);
  },
);
