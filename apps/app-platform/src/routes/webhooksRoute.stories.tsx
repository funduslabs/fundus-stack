import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { IN_DEMO, MEMBER, modulesWithUrlSource } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Webhooks" } satisfies Meta;

export default meta;

const SUBSCRIPTIONS = "*/api/platform/v1/webhook-subscriptions";

export const Webhooks = at({ path: "/organization/webhooks", heading: "Webhooks" });

export const CreateWebhook = at({
  path: "/organization/webhooks?action=create",
  heading: "Webhooks",
  dialog: "Add Webhook",
});

/** Without `platform.manage_webhooks` the page is not found. */
export const WebhooksAsMember = at(
  { path: "/organization/webhooks", heading: "Page Not Found" },
  { persona: MEMBER },
);

/** An organization without subscriptions; the ones it adds open as usual. */
export const WebhooksEmpty: RouteStoryObj = {
  parameters: {
    route: { path: "/organization/webhooks", heading: "Webhooks" } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.get(SUBSCRIPTIONS, () =>
            HttpResponse.json(
              { data: [], links: { next: null } },
              { headers: { "content-type": "application/vnd.api+json" } },
            ),
          ),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** The platform refuses the second event type, a product not enabled for the organization. */
export const CreateWebhookEventTypeRefused: RouteStoryObj = {
  parameters: {
    route: {
      path: "/organization/webhooks?action=create",
      heading: "Webhooks",
      dialog: "Add Webhook",
    } satisfies RouteParameter,
    mockApi: {
      handlers: {
        platform: [
          http.post(SUBSCRIPTIONS, () =>
            HttpResponse.json(
              {
                errors: [
                  {
                    status: "422",
                    code: "validation_failed",
                    detail: "The product mcp-gateway is not enabled.",
                    source: { pointer: "/data/attributes/eventTypes/1" },
                  },
                ],
              },
              { status: 422, headers: { "content-type": "application/vnd.api+json" } },
            ),
          ),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** With a module that offers addresses for the URL. */
export const CreateWebhookWithUrlSource = at(
  { path: "/organization/webhooks?action=create", heading: "Webhooks", dialog: "Add Webhook" },
  { modules: modulesWithUrlSource },
);

/** A demo: the explanation instead of the button, and instead of the form the address asks for. */
export const WebhooksInDemo = at(
  { path: "/organization/webhooks?action=create", heading: "Webhooks" },
  IN_DEMO,
);

/** The installation does not want to know about clicks on "Talk to us", which is the default. */
export const WebhooksInDemoWithoutReport = at(
  { path: "/organization/webhooks", heading: "Webhooks" },
  {
    demoMode: {
      status: "active",
      offFeatures: ["platform.add_webhooks"],
      contactUrl: "https://example.com/contact",
    },
  },
);
