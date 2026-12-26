import { strictEqual } from "node:assert";
import { Then } from "@cucumber/cucumber";
import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Then(
  "{string} has {int} notification(s) in {string}",
  async function (this: PlatformWorld, alias: string, count: number, tenant: string) {
    const document = await callAsClient({
      environment: this.environment,
      client: requirePrincipal(this, alias).client,
      method: "GET",
      host: requireTenant(this, tenant).host,
      path: "/api/platform/v1/auth/notifications?page[size]=200",
      expectedStatus: 200,
    });
    const notifications = readJsonPointer(document, "/data");
    strictEqual(Array.isArray(notifications) ? notifications.length : undefined, count);
  },
);
