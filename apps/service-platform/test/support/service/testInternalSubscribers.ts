import { internalSubscriberPathOf } from "../webhooks/internalSubscriberPathOf.ts";
import { internalSubscriberSecretOf } from "../webhooks/internalSubscriberSecretOf.ts";

/**
 * The internal subscribers of the test installation, all served by the stub
 * product: `wiki` (the test product of that name) and `service-operator`
 * (a service that is no product). The secrets are test values only.
 */
export function testInternalSubscribers(stubProductUrl: string): Record<string, unknown>[] {
  return [
    {
      name: "wiki",
      url: `${stubProductUrl}${internalSubscriberPathOf("wiki")}`,
      eventTypes: [
        "platform.user.deleted",
        "platform.user.deactivated",
        "platform.product.*",
        "platform.tenant.purge_due",
      ],
      secret: internalSubscriberSecretOf("wiki"),
    },
    {
      name: "service-operator",
      url: `${stubProductUrl}${internalSubscriberPathOf("service-operator")}`,
      eventTypes: ["platform.user.deactivated", "platform.tenant.*"],
      secret: internalSubscriberSecretOf("service-operator"),
    },
  ];
}
