import { createRoute } from "@tanstack/react-router";
import { WebhookPage } from "../modules/webhooks/components/WebhookPage.tsx";
import { WEBHOOKS_PATH } from "../constants/WEBHOOKS_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** One webhook subscription with its delivery log, `/organization/webhooks/$subscriptionId`. */
export const webhookRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: `${WEBHOOKS_PATH}/$subscriptionId`,
  component: WebhookPage,
});
