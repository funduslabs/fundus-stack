import { strict as assert } from "node:assert";
import { Then, When } from "@cucumber/cucumber";
import { createMailServiceClient } from "@fundusstack/server-sdk/mail";
import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { SIGNING_SECRET } from "../support/constants.ts";
import type { IMailWorld } from "../support/interfaces/IMailWorld.ts";
import { lastExchange } from "../support/lastExchange.ts";

/** The first error object of the last answer. */
function firstError(world: IMailWorld): Readonly<Record<string, unknown>> {
  const body = lastExchange(world).body;
  const error = readJsonPointer(body, "/errors/0");
  if (typeof error !== "object" || error === null)
    throw new Error(`The answer has no error: ${JSON.stringify(body)}`);
  return Object.fromEntries(Object.entries(error));
}

When("the client of the platform asks for the status", async function (this: IMailWorld) {
  if (this.service === undefined) throw new Error("The scenario names no configuration of the service.");
  const client = createMailServiceClient({ url: this.service.url, secret: SIGNING_SECRET });
  assert.ok(client.isOk, "The client of the platform refused the URL or the secret.");
  const status = await client.value.status();
  this.clientAnswer = status.isOk
    ? { isOk: true, contractVersion: status.value.contractVersion }
    : { isOk: false, code: status.error.code };
});

Then("the answer is {int}", function (this: IMailWorld, status: number) {
  const last = lastExchange(this);
  assert.equal(last.status, status, `The answer is ${last.status}: ${JSON.stringify(last.body)}`);
});

Then("every answer is {int}", function (this: IMailWorld, status: number) {
  assert.deepEqual(
    this.exchanges.map((exchange) => exchange.status),
    this.exchanges.map(() => status),
  );
});

Then("the answer is {int} {string}", function (this: IMailWorld, status: number, code: string) {
  const last = lastExchange(this);
  assert.equal(last.status, status, `The answer is ${last.status}: ${JSON.stringify(last.body)}`);
  assert.equal(firstError(this)["code"], code);
});

Then(
  "the answer is {int} {string} at {string}",
  function (this: IMailWorld, status: number, code: string, pointer: string) {
    const last = lastExchange(this);
    assert.equal(last.status, status, `The answer is ${last.status}: ${JSON.stringify(last.body)}`);
    assert.equal(firstError(this)["code"], code);
    assert.equal(readJsonPointer(last.body, "/errors/0/source/pointer"), pointer);
  },
);

Then(
  "the answer is {int} {string} saying {string}",
  function (this: IMailWorld, status: number, code: string, text: string) {
    const last = lastExchange(this);
    assert.equal(last.status, status, `The answer is ${last.status}: ${JSON.stringify(last.body)}`);
    const error = firstError(this);
    assert.equal(error["code"], code);
    assert.ok(
      String(error["detail"]).includes(text),
      `The detail "${String(error["detail"])}" does not say "${text}".`,
    );
  },
);

Then("the answer does not name {string}", function (this: IMailWorld, text: string) {
  const last = lastExchange(this);
  assert.ok(
    !JSON.stringify(last.body).includes(text),
    `The answer names ${text}: ${JSON.stringify(last.body)}`,
  );
});

Then("the answer has {string} {string}", function (this: IMailWorld, pointer: string, value: string) {
  assert.equal(readJsonPointer(lastExchange(this).body, pointer), value);
});
