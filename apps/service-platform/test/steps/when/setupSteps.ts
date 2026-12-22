/**
 * @file `When` steps of a self-hosted installation with `platform.setup`
 * (table rows `address`, `organisation` and `owner`, an alias), its owner's
 * invitation and the server commands.
 */
import { interpolate, waitForMail } from "@fundusstack/testing";
import { equal, ok } from "node:assert/strict";
import { type DataTable, When } from "@cucumber/cucumber";
import { findFreePort } from "@fundusstack/testing";
import { createTestClient } from "../../support/createTestClient.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import { acceptInvitationThroughApi } from "../../support/identity/acceptInvitationThroughApi.ts";
import { readUserIdThroughApi } from "../../support/identity/readUserIdThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { scenarioStoresOf } from "../../support/installation/scenarioStoresOf.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { runServerCommand } from "../../support/service/runServerCommand.ts";
import { startInstallation } from "../../support/service/startInstallation.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";

/** How long the start of an installation and its gateway may take. */
const START_TIMEOUT_MS = 180_000;

/** The `platform.setup` of a step's table, its owner as an alias. */
function setupOf(world: PlatformWorld, table: DataTable) {
  const rows = table.rowsHash();
  const owner = rows["owner"] ?? "";
  const ownerEmail = mailAddressOf(owner, world.scenarioId);
  world.values.set(`${owner}.email`, ownerEmail);
  return {
    address: interpolate(rows["address"] ?? "", world.values),
    organisation: rows["organisation"] ?? "",
    ownerEmail,
  };
}

When(
  "the self-hosted installation starts with the setup section:",
  { timeout: START_TIMEOUT_MS },
  async function (this: PlatformWorld, table: DataTable) {
    await startInstallation(this, { replicas: 1, ...setupOf(this, table) });
  },
);

When(
  "{int} replicas of the self-hosted installation start with the setup section:",
  { timeout: START_TIMEOUT_MS },
  async function (this: PlatformWorld, replicas: number, table: DataTable) {
    await startInstallation(this, { replicas, ...setupOf(this, table) });
  },
);

When(
  "the self-hosted installation starts without the product {string} with the setup section:",
  { timeout: START_TIMEOUT_MS },
  async function (this: PlatformWorld, withoutProduct: string, table: DataTable) {
    await startInstallation(this, { replicas: 1, withoutProduct, ...setupOf(this, table) });
  },
);

When(
  "a replica without the product {string} joins the self-hosted installation with the setup section:",
  { timeout: START_TIMEOUT_MS },
  async function (this: PlatformWorld, withoutProduct: string, table: DataTable) {
    await startInstallation(this, { replicas: 1, withoutProduct, isRollout: true, ...setupOf(this, table) });
  },
);

When(
  "the earlier replica of the installation stops",
  { timeout: 60_000 },
  async function (this: PlatformWorld) {
    // The replica that joined last and its gateway keep running.
    await Promise.all(this.replicas.splice(0, this.replicas.length - 2).map((replica) => replica.stop()));
  },
);

When(
  "the self-hosted installation starts without a mail server with the setup section:",
  { timeout: START_TIMEOUT_MS },
  async function (this: PlatformWorld, table: DataTable) {
    // Nothing listens on a free port, so every mail fails.
    await startInstallation(this, { replicas: 1, smtpPort: await findFreePort(), ...setupOf(this, table) });
  },
);

/** Gives the server commands a configuration whose mail server answers again. */
When("the mail server of the installation answers again", function (this: PlatformWorld) {
  const { environment } = this;
  ok(this.installation !== undefined, "The scenario has no fresh installation.");
  this.installationConfigFile = writeTestConfig({
    ...environment,
    servicePort: environment.service.port,
    operatorSetup: "no-operators",
    ...scenarioStoresOf(this),
    directory: environment.runDirectory,
    fileName: `command-${this.scenarioId}.yaml`,
  });
});

When(
  "the service is started with the setup section:",
  { timeout: 60_000 },
  async function (this: PlatformWorld, table: DataTable) {
    const { environment } = this;
    const name = `invalid-setup-${this.scenarioId}`;
    const { address, organisation, ownerEmail } = table.rowsHash();
    try {
      await startReplica(this, {
        name,
        port: await findFreePort(),
        configFile: writeTestConfig({
          ...environment,
          servicePort: environment.service.port,
          directory: environment.runDirectory,
          fileName: `${name}.yaml`,
          setting: { path: ["platform", "setup"], value: { address, organisation, ownerEmail } },
        }),
        runDirectory: environment.runDirectory,
        network: environment.network,
      });
    } catch (error) {
      this.startFailure = error instanceof Error ? error.message : String(error);
    }
  },
);

When(
  "{string} accepts the invitation of the installation to {string}",
  async function (this: PlatformWorld, alias: string, tenantAlias: string) {
    const tenant = requireTenant(this, tenantAlias);
    const email = this.values.get(`${alias}.email`) ?? "";
    const client = createTestClient();
    await acceptInvitationThroughApi({
      environment: this.environment,
      client,
      tenant,
      email,
      displayName: alias,
      token:
        this.values.get(`${alias}.invitationToken`) ??
        (await invitationTokenOf(this, { email, tenant: tenant.alias })),
    });
    const organization = (await callAsClient({
      environment: this.environment,
      client,
      method: "GET",
      host: tenant.host,
      path: "/api/platform/v1/organization",
      expectedStatus: 200,
    })) as {
      readonly data: {
        readonly id: string;
        readonly attributes: { readonly name: string; readonly slug: string };
      };
    };
    equal(organization.data.attributes.name, this.values.get(`${tenantAlias}.organisation`));
    this.tenants.set(tenantAlias, {
      ...tenant,
      id: organization.data.id,
      slug: organization.data.attributes.slug,
      ownerAlias: alias,
    });
    this.values.set(`${tenantAlias}.id`, organization.data.id);
    this.principals.set(alias, { alias, email, headers: {}, client });
    this.values.set(
      `${alias}.id`,
      await readUserIdThroughApi({ environment: this.environment, client, tenant }),
    );
  },
);

/** The token of the newest invitation mail of the installation's organisation to the address. */
async function invitationTokenOf(
  world: PlatformWorld,
  input: { readonly email: string; readonly tenant: string },
): Promise<string> {
  const mail = await waitForMail({
    mailpit: world.environment.mailpit,
    to: input.email,
    subject: `You are invited to ${world.values.get(`${input.tenant}.organisation`) ?? ""}`,
  });
  const token = /token=([\w-]+)/u.exec(mail.text)?.[1];
  ok(token, `The invitation mail has no token:\n${mail.text}`);
  return token;
}

When(
  "{string} takes the cookies of {string} to the address {string}",
  function (this: PlatformWorld, alias: string, from: string, to: string) {
    const principal = this.principals.get(alias);
    const cookies = principal?.client.cookies.get(interpolate(from, this.values));
    ok(principal !== undefined && cookies !== undefined, `${alias} has no cookie of ${from}.`);
    principal.client.cookies.set(interpolate(to, this.values), new Map(cookies));
  },
);

When(
  "the server command {string} runs in the installation",
  { timeout: 30_000 },
  async function (this: PlatformWorld, line: string) {
    const [command = "", ...args] = interpolate(line, this.values).split(" ");
    this.lastCommand = await runServerCommand({
      command,
      args,
      // Without an installation of its own, the scenario runs the command beside the service of the run.
      configFile: this.installationConfigFile ?? this.environment.configFile,
      network: this.environment.network,
    });
  },
);
