Feature: Webhook deliveries are retried, logged and guarded
  The delivery worker attempts due deliveries beside the outbox. A failed
  attempt is retried with exponential backoff until `webhooks.maxAttempts`
  (3 in tests), then the delivery is `dead`. A subscription disables
  itself after `webhooks.disableAfterFailures` failed attempts in a row
  (5 in tests). Endpoints whose host resolves to a private, loopback or
  link-local address that is not allowed are never contacted.

  Background:
    Given an organization "acme" with the owner "alice"
    And the webhook receiver answers 500 at "/failing"

  Scenario: A failing endpoint is retried until the delivery is dead
    Given "alice" subscribed "{webhookReceiver}/failing" of tenant "acme" to "platform.webhook_subscription.created" as "failing"
    When the webhook receiver receives 3 deliveries of "platform.webhook_subscription.created" with the same webhook-id
    And "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[subscription]={failing}" to tenant "acme" until the response value "/data/0/attributes/status" is "dead"
    Then the response value "/data/0/attributes/attempts" is "3"
    And the response value "/data/0/attributes/responseStatus" is "500"
    And the response value "/data/0/attributes/nextAttemptAt" is "null"

  @event:platform.webhook_subscription.disabled
  Scenario: A subscription disables itself after failures in a row
    Given "alice" subscribed "{webhookReceiver}/watcher" of tenant "acme" to "platform.webhook_subscription.disabled" as "watcher"
    And "alice" subscribed "{webhookReceiver}/failing" of tenant "acme" to "platform.team.created" as "failing"
    And "alice" created the team "first" in "acme"
    And the webhook receiver receives 3 deliveries of "platform.team.created" with the same webhook-id
    When "alice" created the team "second" in "acme"
    Then the webhook receiver receives a delivery of "platform.webhook_subscription.disabled" at "/watcher"
    And the delivery value "/data/webhookSubscriptionId" is "{failing}"
    And the delivery value "/data/reason" is "consecutive_failures"
    And the delivery value "/actor/type" is "system"
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/{failing}" to tenant "acme"
    Then the response value "/data/attributes/status" is "disabled"
    And the response value "/data/attributes/disabledReason" is "consecutive_failures"
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[eventType]=platform.team.created" to tenant "acme" until the response value "/data/0/attributes/status" is "dead"
    Then the response value "/data/0/attributes/attempts" is "2"
    And the response value "/data/0/attributes/responseStatus" is "500"
    And the response value "/data/1/attributes/attempts" is "3"

  @event:platform.webhook_subscription.created
  Scenario: A host name that resolves to a forbidden address is not contacted
    Given "alice" subscribed "{webhookReceiverByName}/named" of tenant "acme" to "platform.webhook_subscription.created" as "named"
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[subscription]={named}" to tenant "acme" until the response value "/data/0/attributes/status" is "dead"
    Then the response value "/data/0/attributes/responseStatus" is "null"
    And the webhook receiver receives no delivery of "platform.webhook_subscription.created"
