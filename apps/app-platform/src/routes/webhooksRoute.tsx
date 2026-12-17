import { createRoute } from "@tanstack/react-router";
import { WebhooksPage } from "../pages/webhooks/WebhooksPage.tsx";
import { WEBHOOKS_PATH } from "../pages/webhooks/webhooksPath.ts";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's webhook subscriptions, `/organization/webhooks`. */
export const webhooksRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: WEBHOOKS_PATH,
  component: WebhooksPage,
});
