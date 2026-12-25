import { internalSubscriberPathOf } from "../webhooks/internalSubscriberPathOf.ts";
import { internalSubscriberSecretOf } from "../webhooks/internalSubscriberSecretOf.ts";

/**
 * The internal subscribers of the test installation, all served by the stub
 * product: `wiki` (the test product of that name) and `service-operator`
 * (a service that is no product), which also gets the events of the
 * operators' own sessions, sign-ins, authenticator apps and recovery codes
 * and the resets of their access, and the answers to the question for a tour
 * and the clicks on "Talk to us".
 * The secrets are test values only.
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
      eventTypes: [
        "platform.user.deactivated",
        "platform.tenant.*",
        "platform.operator_session.*",
        "platform.operator_sign_in.*",
        "platform.operator_mfa_factor.*",
        "platform.operator_recovery_codes.*",
        "platform.operator.access_reset",
        "platform.tour_choice.*",
        "platform.demo.*",
      ],
      secret: internalSubscriberSecretOf("service-operator"),
    },
  ];
}
