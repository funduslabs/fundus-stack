import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { createUuidV7, type EventEnvelope } from "@fundusstack/core";
import type { FakeDeletionEventType } from "../../fakePlatform/interfaces/FakeDeletionEventType.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { contractStateOf } from "../contractStateOf.ts";
import { countTenantData } from "../deletion/countTenantData.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";
import type { DeletionState } from "../interfaces/DeletionState.ts";
import { requireOption } from "../requireOption.ts";
import { postWebhookDelivery } from "../webhooks/postWebhookDelivery.ts";

/** The deletion events by what a step calls them. */
const EVENT_TYPES: Readonly<Record<string, FakeDeletionEventType>> = {
  "its tenant": "platform.tenant.purge_due",
  "the product's data": "platform.product.purge_due",
};

/** The state of each scenario's world. */
const states = new WeakMap<ExchangeWorld, DeletionState>();

/** What the scenario of a world holds. */
function stateOf(world: ExchangeWorld): DeletionState {
  const state = states.get(world);
  ok(state, "The service holds no data yet; a Given step must come first.");
  return state;
}

/** The tenant of the organisation a step names, `first` or `second`. */
function tenantOf(world: ExchangeWorld, organization: string): string {
  const tenantId = stateOf(world).tenantIds[organization];
  ok(tenantId, `There is no ${organization} organization.`);
  return tenantId;
}

/**
 * Registers the steps of the deletion feature: the service deletes all it
 * holds of a tenant when the platform asks for it, confirms it, and deletes
 * nothing when the platform does not ask for it.
 */
export function defineDeletionSteps(options: ContractStepsInput): void {
  const deletionOf = (world: ExchangeWorld) => {
    const deletion = requireOption(options.deletion, "deletion");
    const database = requireOption(options.database, "database");
    ok(
      deletion.isOk && database.isOk,
      "The deletion feature needs the options deletion and database of defineContractSteps.",
    );
    return { deletion: deletion.value(world), database: database.value(world) };
  };

  /** Delivers an event to the service's webhook endpoint, signed, and keeps the answer. */
  const deliver = async (world: ExchangeWorld, event: EventEnvelope, id: string): Promise<void> => {
    const exchange = await postWebhookDelivery({
      world,
      options,
      id,
      body: JSON.stringify(event),
      signature: "valid",
    });
    ok(exchange.isOk, exchange.isOk ? undefined : exchange.error.detail);
    contractStateOf(world).sweep = [exchange.value];
  };

  Given("the service holds data of two organizations", async function (this: ExchangeWorld) {
    const { deletion, database } = deletionOf(this);
    const tenantIds: Record<string, string> = {};
    const held = new Map<string, Record<string, number>>();
    for (const organization of ["first", "second"]) {
      const { tenantId } = await deletion.platform.addOrganization(true);
      await deletion.createData(tenantId);
      const counts = await countTenantData(database, deletion, tenantId);
      ok(Object.keys(counts).length > 0, "createData created nothing the feature can see.");
      tenantIds[organization] = tenantId;
      held.set(tenantId, counts);
    }
    states.set(this, { tenantIds, held });
  });

  When(
    "the platform asks the service to delete {string} of the {word} organization",
    async function (this: ExchangeWorld, what: string, organization: string) {
      const eventType = EVENT_TYPES[what];
      ok(eventType, `Unknown deletion "${what}"; use one of: ${Object.keys(EVENT_TYPES).join(", ")}`);
      const { deletion } = deletionOf(this);
      const tenantId = tenantOf(this, organization);
      const event = await deletion.platform.startDeletion({ tenantId, eventType });
      stateOf(this).delivered = { event, eventType };
      await deliver(this, event, event.id);
    },
  );

  When("the platform delivers that deletion again", async function (this: ExchangeWorld) {
    const { delivered } = stateOf(this);
    ok(delivered, "No deletion was delivered; a When step must come first.");
    await deliver(this, delivered.event, delivered.event.id);
  });

  When(
    "the platform delivers the deletion of another product's data of the {word} organization",
    async function (this: ExchangeWorld, organization: string) {
      const { deletion } = deletionOf(this);
      const tenantId = tenantOf(this, organization);
      // This product has a deletion of its own to confirm, so only the event's product keeps it from acting.
      const own = await deletion.platform.startDeletion({
        tenantId,
        eventType: "platform.product.purge_due",
      });
      stateOf(this).delivered = { event: own, eventType: "platform.product.purge_due" };
      const id = createUuidV7();
      await deliver(this, { ...own, id, data: { tenantId, productId: "another-product" } }, id);
    },
  );

  When(
    "the platform delivers a deletion of the product's data of the {word} organization that does not run any more",
    async function (this: ExchangeWorld, organization: string) {
      const { deletion } = deletionOf(this);
      const tenantId = tenantOf(this, organization);
      const eventType = "platform.product.purge_due";
      const event = await deletion.platform.startDeletion({ tenantId, eventType });
      deletion.platform.finishDeletion({ tenantId, eventType });
      await deletion.platform.setProductEnabled(tenantId, true);
      stateOf(this).delivered = { event, eventType };
      await deliver(this, event, event.id);
    },
  );

  When(
    "the platform delivers the deletion of the tenant of the {word} organization after removing it",
    async function (this: ExchangeWorld, organization: string) {
      const { deletion } = deletionOf(this);
      const tenantId = tenantOf(this, organization);
      const eventType = "platform.tenant.purge_due";
      const event = await deletion.platform.startDeletion({ tenantId, eventType });
      deletion.platform.finishDeletion({ tenantId, eventType });
      stateOf(this).delivered = { event, eventType };
      await deliver(this, event, event.id);
    },
  );

  Then(
    "the service holds no data of the {word} organization",
    async function (this: ExchangeWorld, organization: string) {
      const { deletion, database } = deletionOf(this);
      deepStrictEqual(await countTenantData(database, deletion, tenantOf(this, organization)), {});
    },
  );

  Then(
    "the service holds the data of the {word} organization as before",
    async function (this: ExchangeWorld, organization: string) {
      const { deletion, database } = deletionOf(this);
      const tenantId = tenantOf(this, organization);
      deepStrictEqual(await countTenantData(database, deletion, tenantId), stateOf(this).held.get(tenantId));
    },
  );

  Then(
    "the service confirmed the deletion for the {word} organization: {word}",
    function (this: ExchangeWorld, organization: string, answer: string) {
      const { deletion } = deletionOf(this);
      const { delivered } = stateOf(this);
      ok(delivered, "No deletion was delivered; a When step must come first.");
      const confirmedAt = deletion.platform.deletionConfirmedAt({
        tenantId: tenantOf(this, organization),
        eventType: delivered.eventType,
      });
      strictEqual(typeof confirmedAt === "string" ? "yes" : "no", answer);
    },
  );
}
