import { strictEqual } from "node:assert";
import { randomUUID } from "node:crypto";
import { When } from "@cucumber/cucumber";
import { formatExchange, interpolate, requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The product delivers an event with the given audience (JSON), accepted as new. */
When(
  "{string} delivers {string} about the notebook {string} to tenant {string} for the audience {string}",
  async function (
    this: PlatformWorld,
    product: string,
    type: string,
    notebook: string,
    tenant: string,
    audience: string,
  ) {
    const document = {
      data: {
        type: "events",
        attributes: {
          type,
          actor: { type: "service_account", id: product },
          occurredAt: "2026-11-30T10:00:00.000Z",
          data: { notebook: interpolate(notebook, this.values) },
          audience: JSON.parse(interpolate(audience, this.values)) as unknown,
        },
      },
    };
    this.pendingRequest = {
      headers: { "content-type": "application/vnd.api+json", "idempotency-key": randomUUID() },
      body: JSON.stringify(document),
    };
    await sendScenarioRequest(this, {
      method: "POST",
      path: "/api/platform/v1/events",
      tenant,
      principal: product,
    });
    const exchange = requireLastExchange(this);
    strictEqual(exchange.response.status, 201, formatExchange(exchange));
  },
);
