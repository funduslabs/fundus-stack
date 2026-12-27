/**
 * @file `Given` steps of a platform that links the privacy notice of
 * `TEST_PRIVACY` (`platform.privacy`): in demos only, or in every mail of the
 * scenario's fresh installation.
 */
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { ok } from "node:assert/strict";
import { Given } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { claimOperatorAddress } from "../../support/identity/claimOperatorAddress.ts";
import { operatorPoolAddresses } from "../../support/identity/operatorPoolAddresses.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { TestIdentity } from "../../support/interfaces/TestIdentity.ts";
import { STAND_IN_MAIL_SERVICE_SECRET } from "../../support/mail/STAND_IN_MAIL_SERVICE_SECRET.ts";
import { standInMailServicePathOf } from "../../support/mail/standInMailServicePathOf.ts";
import { TEST_PRIVACY } from "../../support/mail/TEST_PRIVACY.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";

/**
 * The identity state with a harness operator of its own: the session of the
 * run's belongs to the shared installation, and signing it in here would use
 * up the sign-ins its address has there.
 */
function identityOfFreshInstallation(shared: TestIdentity, email: string): TestIdentity {
  return {
    harnessOperator: { email, client: createTestClient(), sessionExpiresAt: 0 },
    get claimedOperators() {
      return shared.claimedOperators;
    },
    set claimedOperators(count: number) {
      shared.claimedOperators = count;
    },
  };
}

Given(
  "the platform links its privacy notice in demos",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    // Its addresses have a port of their own, which is `{servicePort}` from now on, so operators reach it too.
    const gatewayPort = await findFreePort();
    this.values.set("servicePort", String(gatewayPort));
    await startReplicaBehindGateway(this, {
      name: `privacy-${this.scenarioId}`,
      // Without a scope: demos only is the default.
      config: { settings: [{ path: ["platform", "privacy"], value: TEST_PRIVACY }] },
      gatewayPort,
    });
  },
);

Given(
  "the service runs on that installation with its privacy notice in all mails, reminders every {string} and the operators' mails in {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, reminder: string, language: string) {
    ok(this.installation !== undefined, "Mails of every kind need Given a fresh installation.");
    const { webhookReceiver, identity } = this.environment;
    const harnessEmail = claimOperatorAddress(this.environment);
    const path = standInMailServicePathOf(this.scenarioId);
    await webhookReceiver.respondWith(path, 202);
    await startReplicaBehindGateway(this, {
      name: `privacy-${this.scenarioId}`,
      config: {
        settings: [
          { path: ["platform", "privacy"], value: { ...TEST_PRIVACY, scope: "all" } },
          // Two operators of the scenario's own: the reminder goes to every one, so not to those of other scenarios.
          {
            path: ["platform", "operators"],
            value: [harnessEmail, ...operatorPoolAddresses.slice(identity.claimedOperators).slice(0, 1)],
          },
          { path: ["platform", "durations", "deletionReminder"], value: reminder },
          { path: ["platform", "mail", "operatorLanguage"], value: language },
          // A mail service of the scenario's own, which tells the kind of each mail.
          {
            path: ["platform", "mail", "service"],
            value: { url: `${webhookReceiver.internalUrl}${path}`, secret: STAND_IN_MAIL_SERVICE_SECRET },
          },
        ],
      },
      readyTimeoutMs: 120_000,
      // Its own addresses, so its operator address answers the requests sent to its gateway.
      gatewayPort: await findFreePort(),
    });
    const gateway = this.replicas[0];
    ok(gateway !== undefined, "The service has no gateway.");
    // Sign-ins and the harness helpers go to this service from now on.
    this.environment = {
      ...this.environment,
      service: gateway,
      identity: identityOfFreshInstallation(identity, harnessEmail),
    };
  },
);
