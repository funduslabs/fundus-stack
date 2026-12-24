/**
 * @file Steps that send more requests at once than the pool of the platform
 * has connections, while another organization is served. Each comes from a
 * client address of its own, so the gateway limits none of them.
 */
import { deepEqual, equal } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { sendAtOnce } from "../../support/http/sendAtOnce.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { ScenarioRequestInput } from "../../support/interfaces/ScenarioRequestInput.ts";

/** How long the requests may take together; far more than they need, far less than waiting for good. */
const AT_ONCE = { timeout: 60_000 } as const;

/** The request of somebody else: a user reads the organization, for which the platform needs its database. */
function organizationRequestOf(principal: string, tenant: string): ScenarioRequestInput {
  return { method: "GET", path: "/api/platform/v1/organization", tenant, principal };
}

/** Sends the prepared request many times at once, while somebody else is served. */
async function sendPreparedAtOnce(
  world: PlatformWorld,
  input: {
    readonly count: number;
    readonly request: ScenarioRequestInput;
    readonly other: ScenarioRequestInput;
  },
): Promise<void> {
  const prepared = world.pendingRequest;
  await sendAtOnce(world, {
    count: input.count,
    send: () => {
      world.pendingRequest = prepared;
      return sendScenarioRequest(world, {
        ...input.request,
        clientAddress: createTestClient().clientAddress,
      });
    },
    sendMeanwhile: async () => {
      world.pendingRequest = { headers: {} };
      const { response } = await sendScenarioRequest(world, input.other);
      equal(response.status, 200, response.text);
    },
  });
}

When(
  "I send {int} times at once {word} {string} to tenant {string}, while {string} of {string} is served",
  AT_ONCE,
  async function (
    this: PlatformWorld,
    count: number,
    method: string,
    path: string,
    tenant: string,
    other: string,
    otherTenant: string,
  ) {
    await sendPreparedAtOnce(this, {
      count,
      request: { method, path, tenant },
      other: organizationRequestOf(other, otherTenant),
    });
  },
);

When(
  "{string} sends {int} times at once {word} {string} to tenant {string}, while {string} of {string} is served",
  AT_ONCE,
  async function (
    this: PlatformWorld,
    principal: string,
    count: number,
    method: string,
    path: string,
    tenant: string,
    other: string,
    otherTenant: string,
  ) {
    await sendPreparedAtOnce(this, {
      count,
      request: { method, path, tenant, principal },
      other: organizationRequestOf(other, otherTenant),
    });
  },
);

Then("each of these requests is answered {int}", function (this: PlatformWorld, status: number) {
  deepEqual([...new Set(this.simultaneousStatuses)], [status]);
});

Then(
  "each of these requests is answered {int} with the error {string}",
  function (this: PlatformWorld, status: number, code: string) {
    deepEqual([...new Set(this.simultaneousStatuses)], [status]);
    deepEqual([...new Set(this.simultaneousErrorCodes)], [code]);
  },
);

Then(
  "one of these requests is answered {int} and every other {int}",
  function (this: PlatformWorld, first: number, others: number) {
    const [one, ...rest] = this.simultaneousStatuses.toSorted(
      (a, b) => Number(b === first) - Number(a === first),
    );
    equal(one, first);
    deepEqual([...new Set(rest)], [others]);
  },
);
