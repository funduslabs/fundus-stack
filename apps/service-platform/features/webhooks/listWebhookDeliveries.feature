Feature: List webhook deliveries
  Admins with `platform.manage_webhooks` read the delivery log of every
  subscription, newest first by default, filtered by subscription, status
  and event type. Deliveries are kept for `durations.webhookRetention`
  (8 s in tests). Without the permission the list is empty.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed "{webhookReceiver}/first" of tenant "acme" to "platform.webhook_subscription.*, platform.team.created" as "first"
    And "alice" subscribed "{webhookReceiver}/second" of tenant "acme" to "platform.team.created" as "second"
    And "alice" created the team "devs" in "acme"
    And the webhook receiver receives a delivery of "platform.team.created" at "/first"
    And the webhook receiver receives a delivery of "platform.team.created" at "/second"

  @operation:listWebhookDeliveries:200
  Scenario: An owner lists the deliveries, newest first, with their subscriptions
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[subscription]={first}&include=subscription" to tenant "acme" until the response value "/data/0/attributes/status" is "succeeded"
    Then the response status is 200
    And the response lists 3 resources
    And the response value "/data/0/attributes/eventType" is "platform.team.created"
    And the response value "/data/0/attributes/attempts" is "1"
    And the response value "/data/0/attributes/responseStatus" is "204"
    And the response value "/data/0/attributes/nextAttemptAt" is "null"
    And the response value "/data/0/relationships/subscription/data/id" is "{first}"
    And the response value "/data/0/relationships/redeliveryOf/data" is "null"
    And the response value "/data/2/attributes/eventType" is "platform.webhook_subscription.created"
    And the response value "/included/0/id" is "{first}"
    And the response has no value "/included/1"
    And the response matches the documented schema

  @operation:listWebhookDeliveries:200
  @event:platform.team.created
  Scenario: Filters by event type and status, oldest first
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[eventType]=platform.team.created&sort=createdAt" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[status]=dead" to tenant "acme"
    Then the response lists 0 resources

  @operation:listWebhookDeliveries:200
  Scenario: Deliveries past the retention are gone
    When "alice" sends GET "/api/platform/v1/webhook-deliveries" to tenant "acme"
    Then the response lists 4 resources
    And I remember the response value "/data/0/id" as "delivery"
    When 9 seconds pass
    And "alice" sends GET "/api/platform/v1/webhook-deliveries" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/webhook-deliveries/{delivery}" to tenant "acme"
    Then the response status is 404

  @operation:listWebhookDeliveries:403
  Scenario: A member without the permission is refused
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/webhook-deliveries" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listWebhookDeliveries:400
  Scenario: An unknown include is a bad request
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?include=event" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listWebhookDeliveries:401
  Scenario: Without a session nobody lists
    When I send GET "/api/platform/v1/webhook-deliveries" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listWebhookDeliveries:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/webhook-deliveries" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
