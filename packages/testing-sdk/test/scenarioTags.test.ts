import { describe, expect, it } from "vitest";
import { findScenarioTagProblems } from "@fundusstack/testing-sdk/coverage";

/** A document with two statuses of one operation, a third party's webhook, an event and a tool. */
const document = {
  "x-fundus-events": ["orders.order.created"],
  "x-fundus-consumes": [{ type: "platform.tenant.deleted" }],
  paths: {
    "/api/orders/v1/orders": {
      post: { operationId: "createOrder", responses: { "201": {}, "422": {}, default: {} } },
    },
    "/api/orders/v1/stripe-events": {
      post: {
        operationId: "receiveStripeEvent",
        "x-fundus-protocol": "https://docs.stripe.com/webhooks",
        "x-fundus-mcp-tools": ["list_orders"],
        responses: { "204": {} },
      },
    },
    "/.well-known/jwks.json": {
      get: {
        operationId: "getJwks",
        "x-fundus-protocol": "https://www.rfc-editor.org/rfc/rfc7517",
        responses: {},
      },
    },
  },
};

/** Every tag the document asks for. */
const complete = `Feature: Orders

  @operation:createOrder:201 @event:orders.order.created
  Scenario: An order is created
    Given nothing

  @operation:createOrder:422
  @operation:receiveStripeEvent:204 @webhook:receiveStripeEvent @mcp:list_orders @event:platform.tenant.deleted
  Scenario: Everything else
    # @operation:createOrder:500 in a comment counts for nothing
    Given nothing
`;

describe("findScenarioTagProblems", () => {
  it("finds nothing when every operation and status, event, webhook and tool is tagged", () => {
    expect(
      findScenarioTagProblems({ documents: [document], features: [{ path: "a.feature", text: complete }] }),
    ).toEqual([]);
  });

  it("names a documented status no scenario is tagged with, unless it is pending", () => {
    const text = complete.replace("@operation:createOrder:422\n", "");
    const features = [{ path: "a.feature", text }];
    expect(findScenarioTagProblems({ documents: [document], features })).toEqual([
      "No scenario is tagged @operation:createOrder:422.",
    ]);
    expect(
      findScenarioTagProblems({
        documents: [document],
        features,
        pending: { "@operation:createOrder:422": "FUN-1" },
      }),
    ).toEqual([]);
  });

  it("accepts a documented 429 with and without a scenario, and no 429 the operation does not document", () => {
    const limited = {
      paths: {
        "/api/orders/v1/orders": {
          get: { operationId: "listOrders", responses: { "200": {}, "429": {} } },
          post: { operationId: "createOrder", responses: { "201": {} } },
        },
      },
    };
    const problemsOf = (tags: string) =>
      findScenarioTagProblems({
        documents: [limited],
        features: [{ path: "a.feature", text: `Feature: Orders\n\n  ${tags}\n  Scenario: All\n` }],
      });
    expect(problemsOf("@operation:listOrders:200 @operation:createOrder:201")).toEqual([]);
    expect(
      problemsOf("@operation:listOrders:200 @operation:listOrders:429 @operation:createOrder:201"),
    ).toEqual([]);
    expect(problemsOf("@operation:listOrders:429 @operation:createOrder:201")).toEqual([
      "No scenario is tagged @operation:listOrders:200.",
    ]);
    expect(
      problemsOf("@operation:listOrders:200 @operation:createOrder:201 @operation:createOrder:429"),
    ).toEqual(["a.feature:3: @operation:createOrder:429 names nothing the OpenAPI documents describe."]);
  });

  it("names a tag of nothing documented, and a pending tag that is tagged by now or names nothing", () => {
    const text = `${complete}\n  @operation:createOrder:500\n  Scenario: Gone\n    Given nothing\n`;
    expect(
      findScenarioTagProblems({
        documents: [document],
        features: [{ path: "a.feature", text }],
        pending: { "@operation:createOrder:201": "FUN-1", "@event:orders.order.shipped": "FUN-2" },
      }),
    ).toEqual([
      "a.feature:13: @operation:createOrder:500 names nothing the OpenAPI documents describe.",
      "a.feature:3: @operation:createOrder:201 is tagged now; remove it from the pending tags.",
      "The pending tag @event:orders.order.shipped names nothing the OpenAPI documents describe.",
    ]);
  });
});
