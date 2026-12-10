import { createRoute } from "@tanstack/react-router";
import type { HostPage } from "../../router/hostPages.tsx";
import { MANAGE_WEBHOOKS } from "./manageWebhooks.ts";
import { WebhookPage } from "./WebhookPage.tsx";
import { WebhooksPage } from "./WebhooksPage.tsx";
import { WEBHOOKS_PATH } from "./webhooksPath.ts";

/** The webhook screens (ADR G-0011 §8.6): the subscriptions, and one with its delivery log. */
export const webhookPages: readonly HostPage[] = [
  {
    createRoute: (parentRoute) =>
      createRoute({ getParentRoute: () => parentRoute, path: WEBHOOKS_PATH, component: WebhooksPage }),
    navigation: {
      id: "webhooks",
      group: "organization",
      section: "integrations",
      path: WEBHOOKS_PATH,
      icon: "webhook",
      label: (i18n) => i18n.t("webhooks.title"),
      permission: MANAGE_WEBHOOKS,
    },
  },
  {
    createRoute: (parentRoute) =>
      createRoute({
        getParentRoute: () => parentRoute,
        path: `${WEBHOOKS_PATH}/$subscriptionId`,
        component: WebhookPage,
      }),
  },
];
