import { ok, partialDeepStrictEqual, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";
import { Given, Then, When } from "@cucumber/cucumber";
import { readRelationships, type Relationship, type SpiceDbError } from "@fundusstack/authz";
import { attemptSync, createUuidV7, type IResult, ok as okResult } from "@fundusstack/core";
import type { FakePrincipal } from "../fakePlatform/interfaces/FakePrincipal.ts";
import type { ReceivedPlatformEvent } from "../fakePlatform/interfaces/ReceivedPlatformEvent.ts";
import { fakePlatformErrorHeader } from "../fakePlatform/services/fakePlatformErrorHeader.ts";
import { parseRelationship } from "../fakePlatform/mappers/parseRelationship.ts";
import { interpolate } from "../http/interpolate.ts";
import { sendHttpRequest } from "../http/sendHttpRequest.ts";
import type { FakePlatformStepsInput } from "../interfaces/FakePlatformStepsInput.ts";
import type { EventWaitInput } from "../interfaces/EventWaitInput.ts";
import type { FakePlatformWorld } from "../interfaces/FakePlatformWorld.ts";
import type { OrganizationStepInput } from "../interfaces/OrganizationStepInput.ts";
import type { PrincipalStepInput } from "../interfaces/PrincipalStepInput.ts";
import type { ProductCallStepInput } from "../interfaces/ProductCallStepInput.ts";
import { waitUntil } from "../waitUntil.ts";

/** Default of `eventTimeoutMs`. */
const DEFAULT_EVENT_TIMEOUT_MS = 10_000;

/** How long `the platform received no event` watches for a late delivery, in milliseconds. */
const QUIET_PERIOD_MS = 500;

/**
 * Registers the generic steps of a product's features against the fake
 * platform: organisations with the product enabled or not, users and service
 * accounts with permissions, relationships in SpiceDB, calls of the
 * product through the proxy as a principal (optionally through an
 * application, `act`), and assertions on the events the product delivered
 * and on SpiceDB. Call it once from a step file of the product; the world
 * must extend `FakePlatformWorld`, and `defineResponseSteps` covers the
 * responses.
 */
export function defineFakePlatformSteps(input: FakePlatformStepsInput = {}): void {
  const eventTimeoutMs = input.eventTimeoutMs ?? DEFAULT_EVENT_TIMEOUT_MS;

  Given(
    "the product {string} is enabled for the organization {string}",
    async function (this: FakePlatformWorld, product: string, name: string) {
      await addOrganization(this, { name, product, enabled: true });
    },
  );

  Given(
    "the product {string} is not enabled for the organization {string}",
    async function (this: FakePlatformWorld, product: string, name: string) {
      await addOrganization(this, { name, product });
    },
  );

  Given(
    "the product is not enabled any more for the organization {string}",
    async function (this: FakePlatformWorld, name: string) {
      await this.fakePlatform.setProductEnabled(requireOrganization(this, name), false);
    },
  );

  Given(
    "the product is enabled again for the organization {string}",
    async function (this: FakePlatformWorld, name: string) {
      await this.fakePlatform.setProductEnabled(requireOrganization(this, name), true);
    },
  );

  Given(
    "{string} is a user of {string}",
    async function (this: FakePlatformWorld, name: string, organization: string) {
      await addPrincipal(this, { name, organization, type: "user" });
    },
  );

  Given(
    "{string} is a service account of {string}",
    async function (this: FakePlatformWorld, name: string, organization: string) {
      await addPrincipal(this, { name, organization, type: "service_account" });
    },
  );

  Given(
    "{string} holds the permission {string}",
    async function (this: FakePlatformWorld, name: string, permission: string) {
      await this.fakePlatform.grantPermission({ principalId: requirePrincipal(this, name).id, permission });
    },
  );

  Given("the relationship {string} exists", async function (this: FakePlatformWorld, text: string) {
    const relationship = parseRelationship(interpolate(text, this.values));
    if (!relationship.isOk) throw new Error(relationship.error.detail);
    await this.fakePlatform.writeRelationships([relationship.value]);
  });

  When(
    "{string} calls {word} {string} on {string}",
    async function (this: FakePlatformWorld, name: string, method: string, path: string, product: string) {
      await callProduct(this, { name, method, path, product, ...recorderOf(input) });
    },
  );

  When(
    "{string} calls {word} {string} on {string} with:",
    async function (
      this: FakePlatformWorld,
      name: string,
      method: string,
      path: string,
      product: string,
      body: string,
    ) {
      await callProduct(this, { name, method, path, product, body, ...recorderOf(input) });
    },
  );

  When(
    "{string} calls {word} {string} on {string} through the application {string}",
    async function (
      this: FakePlatformWorld,
      name: string,
      method: string,
      path: string,
      product: string,
      application: string,
    ) {
      await callProduct(this, { name, method, path, product, application, ...recorderOf(input) });
    },
  );

  Then(
    "the platform received the event {string}",
    { timeout: eventTimeoutMs + 5_000 },
    async function (this: FakePlatformWorld, type: string) {
      await waitForEvent(this, { type, timeoutMs: eventTimeoutMs });
    },
  );

  Then(
    "the platform received the event {string} with:",
    { timeout: eventTimeoutMs + 5_000 },
    async function (this: FakePlatformWorld, type: string, expected: string) {
      const shape: unknown = JSON.parse(interpolate(expected, this.values));
      await waitForEvent(this, { type, timeoutMs: eventTimeoutMs, shape });
    },
  );

  Then("the platform received no event {string}", async function (this: FakePlatformWorld, type: string) {
    await sleep(QUIET_PERIOD_MS);
    const received = this.fakePlatform.receivedEvents().filter((event) => event.type === type);
    strictEqual(received.length, 0, `The platform received ${type}: ${JSON.stringify(received)}`);
  });

  Then("SpiceDB has the relationship {string}", async function (this: FakePlatformWorld, text: string) {
    const relationship = parseRelationship(interpolate(text, this.values));
    if (!relationship.isOk) throw new Error(relationship.error.detail);
    const exists = await relationshipExists(this, relationship.value);
    if (!exists.isOk) throw new Error(exists.error.detail);
    ok(exists.value, `SpiceDB has no relationship ${text}.`);
  });

  Then("SpiceDB has no relationship {string}", async function (this: FakePlatformWorld, text: string) {
    const relationship = parseRelationship(interpolate(text, this.values));
    if (!relationship.isOk) throw new Error(relationship.error.detail);
    const exists = await relationshipExists(this, relationship.value);
    if (!exists.isOk) throw new Error(exists.error.detail);
    ok(!exists.value, `SpiceDB has the relationship ${text}.`);
  });
}

/** Creates a named organisation, after checking that the step names the product under test. */
async function addOrganization(world: FakePlatformWorld, input: OrganizationStepInput): Promise<void> {
  requireProduct(world, input.product);
  const organization = await world.fakePlatform.addOrganization(input.enabled);
  world.organizations.set(input.name, organization);
  world.values.set(input.name, organization.tenantId);
}

/** Creates a named user or service account of a named organisation. */
async function addPrincipal(world: FakePlatformWorld, input: PrincipalStepInput): Promise<void> {
  const principal = await world.fakePlatform.addPrincipal({
    tenantId: requireOrganization(world, input.organization),
    type: input.type,
  });
  world.principals.set(input.name, principal);
  world.values.set(input.name, principal.id);
}

/**
 * Calls the product through the fake platform's proxy as a named
 * principal: `/api/<slug><path>` with its token (or a token of an
 * application acting for it, remembered as the application's name),
 * a JSON:API body when given; records the exchange, and the call for the
 * API coverage gate when the product answered it (not a refusal of the
 * fake platform).
 */
async function callProduct(world: FakePlatformWorld, input: ProductCallStepInput): Promise<void> {
  requireProduct(world, input.product);
  const principal = requirePrincipal(world, input.name);
  let token = principal.token;
  if (input.application !== undefined) {
    const applicationId = world.values.get(input.application) ?? createUuidV7();
    world.values.set(input.application, applicationId);
    token = world.fakePlatform.issueAccessToken({ principalId: principal.id, applicationId });
  }
  const path = interpolate(input.path, world.values);
  const body = input.body === undefined ? undefined : interpolate(input.body, world.values);
  const request = {
    method: input.method,
    host: new URL(world.fakePlatform.url).host,
    path: `/api/${world.fakePlatform.productSlug}${path}`,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.api+json, application/json",
      ...(body === undefined ? {} : { "content-type": "application/vnd.api+json" }),
    },
    ...(body === undefined ? {} : { body }),
  };
  const response = await sendHttpRequest({ port: world.fakePlatform.port, ...request });
  const fromProduct = response.headers[fakePlatformErrorHeader] === undefined;
  const operation = fromProduct
    ? input.recordApiCall?.({
        method: input.method,
        path: world.fakePlatform.productPathOf(path),
        status: response.status,
      })
    : undefined;
  world.exchanges.push({ request, response, ...(operation === undefined ? {} : { operation }) });
}

/** The `recordApiCall` option of a call, if set. */
function recorderOf(input: FakePlatformStepsInput): Pick<ProductCallStepInput, "recordApiCall"> {
  return input.recordApiCall === undefined ? {} : { recordApiCall: input.recordApiCall };
}

/** Waits for an event of a type, optionally containing a shape. */
async function waitForEvent(world: FakePlatformWorld, input: EventWaitInput): Promise<ReceivedPlatformEvent> {
  return waitUntil(
    () =>
      world.fakePlatform
        .receivedEvents()
        .find(
          (event) => event.type === input.type && (input.shape === undefined || contains(event, input.shape)),
        ),
    {
      timeoutMs: input.timeoutMs,
      description: `the event ${input.type}${input.shape === undefined ? "" : ` with ${JSON.stringify(input.shape)}`}; received ${JSON.stringify(world.fakePlatform.receivedEvents())}`,
    },
  );
}

/** Whether a value contains a shape (`partialDeepStrictEqual`). */
function contains(value: unknown, shape: unknown): boolean {
  return attemptSync(() => partialDeepStrictEqual(value, shape)).isOk;
}

/** Whether SpiceDB holds exactly this relationship. */
async function relationshipExists(
  world: FakePlatformWorld,
  relationship: Relationship,
): Promise<IResult<boolean, SpiceDbError>> {
  const found = await readRelationships(
    { spiceDb: world.fakePlatform.spiceDb },
    {
      filter: {
        resourceType: relationship.resource.type,
        resourceId: relationship.resource.id,
        relation: relationship.relation,
        subject: relationship.subject,
      },
      consistency: { kind: "full" },
    },
  );
  if (!found.isOk) return found;
  return okResult(found.value.some((stored) => isDeepStrictEqual(stored.subject, relationship.subject)));
}

/** Fails unless a step names the product under test. */
function requireProduct(world: FakePlatformWorld, product: string): void {
  strictEqual(
    product,
    world.fakePlatform.productSlug,
    `The fake platform plays ${world.fakePlatform.productSlug}.`,
  );
}

/** The tenant id of a named organisation. */
function requireOrganization(world: FakePlatformWorld, name: string): string {
  const organization = world.organizations.get(name);
  ok(organization, `No organization is called ${name}.`);
  return organization.tenantId;
}

/** A named principal. */
function requirePrincipal(world: FakePlatformWorld, name: string): FakePrincipal {
  const principal = world.principals.get(name);
  ok(principal, `No user or service account is called ${name}.`);
  return principal;
}
