import { createRoute } from "@tanstack/react-router";
import { WebhookPage } from "../pages/webhooks/WebhookPage.tsx";
import { WEBHOOKS_PATH } from "../pages/webhooks/webhooksPath.ts";
import { shellRoute } from "./shellRoute.tsx";

/** One webhook subscription with its delivery log, `/organization/webhooks/$subscriptionId`. */
export const webhookRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: `${WEBHOOKS_PATH}/$subscriptionId`,
  component: WebhookPage,
});
