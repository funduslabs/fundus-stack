import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import type { IFakeDeletionEventType } from "../interfaces/IFakeDeletionEventType.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { countTenantData } from "./countTenantData.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";
import type { IDeletionState } from "../interfaces/IDeletionState.ts";
import { deletionFeatureOf } from "./deletionFeatureOf.ts";
import { deliverDeletionEvent } from "./deliverDeletionEvent.ts";
import { useDeletionStates } from "../clients/useDeletionStates.ts";

/** The deletion events by what a step calls them. */
const EVENT_TYPES: Readonly<Record<string, IFakeDeletionEventType>> = {
  "its tenant": "platform.tenant.purge_due",
  "the product's data": "platform.product.purge_due",
} as const;

/** What the scenario of a world holds. */
function stateOf(world: IExchangeWorld): IDeletionState {
  const state = useDeletionStates().get(world);
  ok(state, "The service holds no data yet; a Given step must come first.");
  return state;
}

/** Replaces the state of a world's scenario with a copy that holds the event the service was sent. */
function writeDelivered(world: IExchangeWorld, delivered: NonNullable<IDeletionState["delivered"]>): void {
  useDeletionStates().set(world, { ...stateOf(world), delivered });
}

/** The tenant of the organisation a step names, `first` or `second`. */
function tenantOf(world: IExchangeWorld, organization: string): string {
  const tenantId = stateOf(world).tenantIds[organization];
  ok(tenantId, `There is no ${organization} organization.`);
  return tenantId;
}

/**
 * Registers the steps of the deletion feature: the service deletes all it
 * holds of a tenant when the platform asks for it, confirms it, and deletes
 * nothing when the platform does not ask for it.
 *
 * @param options - The service's settings; `deletion`, `database` and `webhookEndpoint` drive the feature.
 */
export function defineDeletionSteps(options: IContractSteps): void {
  defineHoldingSteps(options);
  defineRequestSteps(options);
  defineEndedDeletionSteps(options);
  defineOutcomeSteps(options);
}

/** The step that has the service hold data of two organisations. */
function defineHoldingSteps(options: IContractSteps): void {
  Given("the service holds data of two organizations", async function (this: IExchangeWorld) {
    const { deletion, database } = deletionFeatureOf(this, options);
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
    useDeletionStates().set(this, { tenantIds, held });
  });
}

/** The steps in which the platform asks the service to delete, again, or for another product. */
function defineRequestSteps(options: IContractSteps): void {
  When(
    "the platform asks the service to delete {string} of the {word} organization",
    async function (this: IExchangeWorld, what: string, organization: string) {
      const eventType = EVENT_TYPES[what];
      ok(eventType, `Unknown deletion "${what}"; use one of: ${Object.keys(EVENT_TYPES).join(", ")}`);
      const { deletion } = deletionFeatureOf(this, options);
      const tenantId = tenantOf(this, organization);
      const event = await deletion.platform.startDeletion({ tenantId, eventType });
      writeDelivered(this, { event, eventType });
      await deliverDeletionEvent(this, options, { event, id: event.id });
    },
  );

  When("the platform delivers that deletion again", async function (this: IExchangeWorld) {
    const { delivered } = stateOf(this);
    ok(delivered, "No deletion was delivered; a When step must come first.");
    await deliverDeletionEvent(this, options, { event: delivered.event, id: delivered.event.id });
  });

  When(
    "the platform delivers the deletion of another product's data of the {word} organization",
    async function (this: IExchangeWorld, organization: string) {
      const { deletion } = deletionFeatureOf(this, options);
      const tenantId = tenantOf(this, organization);
      // This product has a deletion of its own to confirm, so only the event's product keeps it from acting.
      const own = await deletion.platform.startDeletion({
        tenantId,
        eventType: "platform.product.purge_due",
      });
      writeDelivered(this, { event: own, eventType: "platform.product.purge_due" });
      const id = createUuidV7();
      await deliverDeletionEvent(this, options, {
        event: { ...own, id, data: { tenantId, productId: "another-product" } },
        id,
      });
    },
  );
}

/** The steps in which the platform delivers a deletion that has ended. */
function defineEndedDeletionSteps(options: IContractSteps): void {
  When(
    "the platform delivers a deletion of the product's data of the {word} organization that does not run any more",
    async function (this: IExchangeWorld, organization: string) {
      const { deletion } = deletionFeatureOf(this, options);
      const tenantId = tenantOf(this, organization);
      const eventType = "platform.product.purge_due";
      const event = await deletion.platform.startDeletion({ tenantId, eventType });
      deletion.platform.finishDeletion({ tenantId, eventType });
      await deletion.platform.setProductEnabled(tenantId, true);
      writeDelivered(this, { event, eventType });
      await deliverDeletionEvent(this, options, { event, id: event.id });
    },
  );

  When(
    "the platform delivers the deletion of the tenant of the {word} organization after removing it",
    async function (this: IExchangeWorld, organization: string) {
      const { deletion } = deletionFeatureOf(this, options);
      const tenantId = tenantOf(this, organization);
      const eventType = "platform.tenant.purge_due";
      const event = await deletion.platform.startDeletion({ tenantId, eventType });
      deletion.platform.finishDeletion({ tenantId, eventType });
      writeDelivered(this, { event, eventType });
      await deliverDeletionEvent(this, options, { event, id: event.id });
    },
  );
}

/** The steps on what the service holds and whether it confirmed the deletion. */
function defineOutcomeSteps(options: IContractSteps): void {
  Then(
    "the service holds no data of the {word} organization",
    async function (this: IExchangeWorld, organization: string) {
      const { deletion, database } = deletionFeatureOf(this, options);
      deepStrictEqual(await countTenantData(database, deletion, tenantOf(this, organization)), {});
    },
  );

  Then(
    "the service holds the data of the {word} organization as before",
    async function (this: IExchangeWorld, organization: string) {
      const { deletion, database } = deletionFeatureOf(this, options);
      const tenantId = tenantOf(this, organization);
      deepStrictEqual(await countTenantData(database, deletion, tenantId), stateOf(this).held.get(tenantId));
    },
  );

  Then(
    "the service confirmed the deletion for the {word} organization: {word}",
    function (this: IExchangeWorld, organization: string, answer: string) {
      const { deletion } = deletionFeatureOf(this, options);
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
