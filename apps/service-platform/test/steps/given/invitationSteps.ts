/**
 * @file Steps for invitations sent in a scenario: the invited person
 * accepts the link from the mail like the invitation page and is signed in.
 */
import { Given } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { acceptInvitationThroughApi } from "../../support/identity/acceptInvitationThroughApi.ts";
import { readUserIdThroughApi } from "../../support/identity/readUserIdThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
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
