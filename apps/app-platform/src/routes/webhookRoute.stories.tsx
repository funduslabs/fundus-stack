import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse, type RequestHandler } from "msw";
import { userEvent, within } from "storybook/test";
import { ADMIN, IN_DEMO, type Persona, webhookDeliveries } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Webhook" } satisfies Meta;

export default meta;

const API = "*/api/platform/v1";
const SIEM = "01900000-000f-7736-8965-6d0000000000";
/** The subscription that disabled itself after failures. */
const CHAT = "01900000-000f-7636-8861-740000000000";
const GERMAN: Persona = { ...ADMIN, locale: "de" };

/** A JSON:API document of the platform. */
function jsonApi(body: Record<string, unknown>, status = 200): Response {
  return HttpResponse.json(body, { status, headers: { "content-type": "application/vnd.api+json" } });
}

/** A story at `route` whose platform answers `handlers` first. */
function answering(route: RouteParameter, handlers: RequestHandler[], persona = ADMIN): RouteStoryObj {
  return {
    parameters: {
      route,
      mockApi: { handlers: { platform: [...handlers, ...platformHandlers({ persona })] } },
    },
  };
}

/** A log of one delivery, succeeded, of `subscriptionId`: nothing in flight, so the page polls only every 30 s. */
function settledDelivery(subscriptionId: string): RequestHandler {
  return http.get(`${API}/webhook-deliveries`, () =>
    jsonApi({
      data: webhookDeliveries.slice(0, 1).map((delivery) => ({
        ...delivery,
        relationships: {
          subscription: { data: { type: "webhook-subscriptions", id: subscriptionId } },
          redeliveryOf: { data: null },
        },
      })),
      links: { next: null },
    }),
  );
}

export const Webhook = at({
  path: `/organization/webhooks/${SIEM}`,
  heading: "https://siem.kestrel.example/fundus",
});

/** The page in German. */
export const WebhookInGerman = at(
  { path: `/organization/webhooks/${SIEM}`, heading: "https://siem.kestrel.example/fundus" },
  { persona: GERMAN },
);

/** Opens the form that changes the webhook. */
async function openEditForm(canvasElement: HTMLElement): Promise<HTMLElement> {
  const page = within(canvasElement.ownerDocument.body);
  await userEvent.click(await page.findByRole("button", { name: "Edit" }, { timeout: 5000 }));
  return page.findByRole("dialog", { name: "Edit Webhook" }, { timeout: 3000 });
}

/** The form that changes the webhook, with its current values. */
export const EditWebhook: RouteStoryObj = {
  ...at({ path: `/organization/webhooks/${SIEM}`, heading: "https://siem.kestrel.example/fundus" }),
  play: async ({ canvasElement }) => {
    await openEditForm(canvasElement);
  },
};

/** Someone else changed the webhook while the form was open: nothing is overwritten. */
export const EditWebhookChangedMeanwhile: RouteStoryObj = {
  ...answering({ path: `/organization/webhooks/${SIEM}`, heading: "https://siem.kestrel.example/fundus" }, [
    http.patch(`${API}/webhook-subscriptions/:id`, () =>
      jsonApi({ errors: [{ status: "412", code: "precondition_failed", detail: "Changed." }] }, 412),
    ),
  ]),
  play: async ({ canvasElement }) => {
    const dialog = within(await openEditForm(canvasElement));
    await userEvent.type(dialog.getByRole("textbox", { name: "Description" }), " in Frankfurt");
    await userEvent.click(dialog.getByRole("button", { name: "Save Changes" }));
    await dialog.findByRole("alert", undefined, { timeout: 5000 });
  },
};

/** In German; the platform refuses a redelivery because the subscription was disabled meanwhile. */
export const WebhookRedeliveryRefused = answering(
  { path: `/organization/webhooks/${SIEM}`, heading: "https://siem.kestrel.example/fundus" },
  [
    http.post(`${API}/webhook-deliveries/:id/redeliver`, () =>
      jsonApi({ errors: [{ status: "409", code: "subscription_disabled", detail: "Disabled." }] }, 409),
    ),
  ],
  GERMAN,
);

/** A subscription that disabled itself after repeated failures, with one delivery in its log. */
export const WebhookDisabledAfterFailures = answering(
  { path: `/organization/webhooks/${CHAT}`, heading: "https://chat.kestrel.example/hooks/fundus" },
  [settledDelivery(CHAT)],
);

/**
 * Reading the subscription fails once its secret was rotated. Its log has nothing in flight: polling every
 * 5 s would start the failing read over before the console's retries give up.
 */
export const WebhookReadFailsAfterRotation = ((): RouteStoryObj => {
  let rotated = false;
  return answering(
    { path: `/organization/webhooks/${SIEM}`, heading: "https://siem.kestrel.example/fundus" },
    [
      http.post(`${API}/webhook-subscriptions/:id/rotate-secret`, () => {
        // The platform's own handler answers; this one only notes the rotation.
        rotated = true;
      }),
      http.get(`${API}/webhook-subscriptions/:id`, () =>
        rotated
          ? jsonApi({ errors: [{ status: "503", code: "unavailable", detail: "Down." }] }, 503)
          : undefined,
      ),
      settledDelivery(SIEM),
    ],
  );
})();

/** A subscription that does not exist. */
export const WebhookNotFound = at({
  path: "/organization/webhooks/01900000-000f-7676-8f6e-650000000000",
  heading: "Webhooks",
});

/** A demo: the subscription can be read and deleted, not changed. */
export const WebhookInDemo = at(
  { path: `/organization/webhooks/${SIEM}`, heading: "https://siem.kestrel.example/fundus" },
  IN_DEMO,
);
