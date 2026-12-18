Feature: Get a webhook delivery
  Admins with `platform.manage_webhooks` read one delivery of the log,
  optionally with its subscription. A missing delivery, or any without
  the permission, is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.webhook_subscription.created"
    And "alice" sends GET "/api/platform/v1/webhook-deliveries" to tenant "acme" until the response value "/data/0/attributes/status" is "succeeded"
    And I remember the response value "/data/0/id" as "delivery"

  @operation:getWebhookDelivery:200
  Scenario: An owner reads a delivery with its subscription
    When "alice" sends GET "/api/platform/v1/webhook-deliveries/{delivery}?include=subscription" to tenant "acme"
    Then the response status is 200
    And the response value "/data/type" is "webhook-deliveries"
    And the response value "/data/attributes/eventType" is "platform.webhook_subscription.created"
    And the response value "/data/attributes/status" is "succeeded"
    And the response value "/data/attributes/lastAttemptAt" matches "^20"
    And the response value "/data/relationships/subscription/data/id" is "{webhookSubscription}"
    And the response value "/included/0/type" is "webhook-subscriptions"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getWebhookDelivery:200
  Scenario: Sparse fieldsets
    When "alice" sends GET "/api/platform/v1/webhook-deliveries/{delivery}?fields[webhook-deliveries]=status" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/attributes/eventType"

  @operation:getWebhookDelivery:404
  Scenario: An unknown delivery is not found
    When "alice" sends GET "/api/platform/v1/webhook-deliveries/01900000-000e-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getWebhookDelivery:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/webhook-deliveries/{delivery}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:getWebhookDelivery:401
  Scenario: Without a session nobody reads it
    When I send GET "/api/platform/v1/webhook-deliveries/{delivery}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getWebhookDelivery:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/webhook-deliveries/{delivery}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
