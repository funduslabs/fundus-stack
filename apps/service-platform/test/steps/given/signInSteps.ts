/**
 * @file `Given` steps that bring a sign-in of the scenario's own client
 * ("I") to a state through the API, so a feature can test the next step.
 * The sign-in id is remembered as `{signIn}`.
 */
import { Given } from "@cucumber/cucumber";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { ScenarioPost } from "../../support/interfaces/ScenarioPost.ts";
import type { ScenarioSignInInput } from "../../support/interfaces/ScenarioSignInInput.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { waitForMail } from "../../support/mailpit/waitForMail.ts";
import { readJsonPointer } from "../../support/readJsonPointer.ts";

/** The mail address of an alias: its principal's, or the scenario address. */
function emailOf(world: PlatformWorld, alias: string): string {
  return world.principals.get(alias)?.email ?? mailAddressOf(alias, world.scenarioId);
}

/** Sends a JSON:API body as "I" and fails unless the status is the expected one. */
async function sendAsMe(world: PlatformWorld, input: ScenarioPost): Promise<unknown> {
  world.pendingRequest = { headers: {}, body: JSON.stringify(input.body) };
  const exchange = await sendScenarioRequest(world, {
    method: "POST",
    path: input.path,
    ...(input.tenant === undefined ? {} : { tenant: input.tenant }),
  });
  if (exchange.response.status !== input.status)
    throw new Error(`Expected ${input.status}: ${exchange.response.text}`);
  return exchange.response.json;
}

/** Starts a sign-in as "I" and remembers its id as `{signIn}`. */
async function startSignIn(world: PlatformWorld, input: ScenarioSignInInput): Promise<void> {
  const json = await sendAsMe(world, {
    ...input,
    path: "/api/platform/v1/auth/sign-ins",
    body: {
      data: {
        type: "sign-ins",
        attributes: { email: emailOf(world, input.alias), principalType: input.principalType },
      },
    },
    status: 201,
  });
  world.values.set("signIn", String(readJsonPointer(json, "/data/id")));
}

/** Verifies the newest emailed code of the alias for `{signIn}`. */
async function verifyEmailedCode(world: PlatformWorld, input: ScenarioSignInInput): Promise<void> {
  const mail = await waitForMail({
    mailpit: world.environment.mailpit,
    to: emailOf(world, input.alias),
    subject: "Your sign-in code",
  });
  await sendAsMe(world, {
    ...input,
    path: "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code",
    body: {
      data: { type: "sign-in-codes", attributes: { code: /code is (\d{6})/u.exec(mail.text)?.[1] ?? "" } },
    },
    status: 200,
  });
}

Given(
  "I started a sign-in of {string} to tenant {string}",
  async function (this: PlatformWorld, alias: string, tenant: string) {
    await startSignIn(this, { alias, principalType: "user", tenant });
  },
);

Given("I started an operator sign-in of {string}", async function (this: PlatformWorld, alias: string) {
  await startSignIn(this, { alias, principalType: "operator" });
});

Given(
  "I verified the emailed code of {string} at tenant {string}",
  async function (this: PlatformWorld, alias: string, tenant: string) {
    await verifyEmailedCode(this, { alias, principalType: "user", tenant });
  },
);

Given(
  "I verified the emailed code of the operator {string}",
  async function (this: PlatformWorld, alias: string) {
    await verifyEmailedCode(this, { alias, principalType: "operator" });
  },
);
