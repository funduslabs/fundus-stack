/**
 * @file `Then` steps of a self-hosted installation with `platform.setup`:
 * its tenant in the database of the scenario, the invitation mails and the
 * outcome of a server command.
 */
import { interpolate, searchMails, useDatabase, waitUntil } from "@fundusstack/testing";
import { equal, ok } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** How long a mail that must not come is waited for. */
const NO_MORE_MAIL_MS = 1_000;

Then(
  "the setup section created the tenant {string} named {string} at the address {string}",
  async function (this: PlatformWorld, alias: string, name: string, address: string) {
    const host = interpolate(address, this.values);
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { id: string; slug: string; host: string; name: string; status: string }[]
        >`select id, slug, host, name, status from platform.tenancy_tenant where from_setup`,
    );
    equal(rows.length, 1);
    const [row] = rows;
    ok(row !== undefined);
    equal(row.host, host);
    equal(row.name, name);
    this.tenants.set(alias, { id: row.id, alias, slug: row.slug, host: row.host });
    this.values.set(`${alias}.id`, row.id);
    this.values.set(`${alias}.host`, row.host);
    this.values.set(`${alias}.organisation`, name);
  },
);

Then("the database has {int} tenant(s)", async function (this: PlatformWorld, count: number) {
  const [row] = await useDatabase(
    superuserUrl(this),
    (sql) => sql<{ count: number }[]>`select count(*)::int as count from platform.tenancy_tenant`,
  );
  equal(row?.count, count);
});

Then(
  "{string} got exactly {int} mail(s) with the subject {string}",
  async function (this: PlatformWorld, alias: string, count: number, subject: string) {
    const to = this.values.get(`${alias}.email`) ?? "";
    const mails = async () =>
      (await searchMails(this.environment.mailpit, to)).filter((mail) => mail.Subject === subject).length;
    await waitUntil(async () => ((await mails()) >= count ? true : undefined), {
      timeoutMs: 10_000,
      description: `${count} mails to ${to} with the subject "${subject}"`,
    });
    await sleep(NO_MORE_MAIL_MS);
    equal(await mails(), count);
  },
);

Then("the command succeeds and says {string}", function (this: PlatformWorld, message: string) {
  const result = this.lastCommand;
  ok(result !== undefined, "No command ran.");
  equal(result.exitCode, 0, result.stderr);
  const expected = interpolate(message, this.values);
  ok(result.stdout.includes(expected), `The command does not say "${expected}":\n${result.stdout}`);
});

Then("the command fails and says {string}", function (this: PlatformWorld, message: string) {
  const result = this.lastCommand;
  ok(result !== undefined, "No command ran.");
  equal(result.exitCode, 1, result.stdout);
  const expected = interpolate(message, this.values);
  ok(result.stderr.includes(expected), `The command does not say "${expected}":\n${result.stderr}`);
});
