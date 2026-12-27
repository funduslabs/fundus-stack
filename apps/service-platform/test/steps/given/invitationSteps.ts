/**
 * @file Steps for invitations sent in a scenario: the invited person
 * accepts the link from the mail like the invitation page and is signed in.
 */
import { Given } from "@cucumber/cucumber";
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { createTestClient } from "../../support/createTestClient.ts";
import { acceptInvitationThroughApi } from "../../support/identity/acceptInvitationThroughApi.ts";
import { readUserIdThroughApi } from "../../support/identity/readUserIdThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailboxOf } from "../../support/mail/mailboxOf.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Given(
  "{string} accepted the invitation to {string}",
  async function (this: PlatformWorld, alias: string, tenantAlias: string) {
    const tenant = requireTenant(this, tenantAlias);
    const email = mailAddressOf(alias, this.scenarioId);
    const client = createTestClient();
    const authenticator = await acceptInvitationThroughApi({
      environment: this.environment,
      client,
      tenant,
      email,
      displayName: alias,
    });
    this.principals.set(alias, {
      alias,
      email,
      headers: {},
      client,
      ...(authenticator ? { authenticator } : {}),
    });
    this.values.set(`${alias}.email`, email);
    this.values.set(
      `${alias}.id`,
      await readUserIdThroughApi({ environment: this.environment, client, tenant }),
    );
  },
);

Given(
  "I remember the token of the invitation of {string} as {string}",
  async function (this: PlatformWorld, address: string, name: string) {
    const to = interpolate(address, this.values);
    const link = /token=([\w-]+)/u;
    const token = await waitUntil(
      () =>
        mailboxOf(this.environment.webhookReceiver, to)
          .map((mail) => link.exec(mail.text)?.[1])
          .find((found) => found !== undefined),
      { timeoutMs: 10_000, description: `an invitation mail to ${to}` },
    );
    this.values.set(name, token);
  },
);
