Feature: Deliver an event again
  Admins with `platform.manage_webhooks` redeliver a delivery: a new
  delivery of the same event, with the same `webhook-id`, so receivers
  that handled it already can ignore the replay. A disabled subscription
  gets no redelivery.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.webhook_subscription.created"
    And "alice" sends GET "/api/platform/v1/webhook-deliveries" to tenant "acme" until the response value "/data/0/attributes/status" is "succeeded"
    And I remember the response value "/data/0/id" as "delivery"

  @smoke @operation:redeliverWebhookDelivery:201
  Scenario: An owner redelivers an event with the same webhook-id
    When "alice" sends POST "/api/platform/v1/webhook-deliveries/{delivery}/redeliver" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "pending"
    And the response value "/data/attributes/attempts" is "0"
    And the response value "/data/relationships/redeliveryOf/data/id" is "{delivery}"
    And the response value "/data/relationships/subscription/data/id" is "{webhookSubscription}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "redelivery"
    And the value "redelivery" differs from the value "delivery"
    And the webhook receiver receives 2 deliveries of "platform.webhook_subscription.created" with the same webhook-id
    And the delivery is signed with the secret "{webhookSecret}"
    When "alice" sends GET "/api/platform/v1/webhook-deliveries/{redelivery}" to tenant "acme" until the response value "/data/attributes/status" is "succeeded"
    Then the response status is 200

  @operation:redeliverWebhookDelivery:409
  Scenario: A disabled subscription gets no redelivery
    Given "alice" sends GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{webhookSubscription}", "attributes": { "status": "disabled" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    When "alice" sends POST "/api/platform/v1/webhook-deliveries/{delivery}/redeliver" to tenant "acme"
    Then the response status is 409
    And the response is the error "subscription_disabled"
    And the response matches the documented schema

  @operation:redeliverWebhookDelivery:404
  Scenario: An unknown delivery is not found
    When "alice" sends POST "/api/platform/v1/webhook-deliveries/01900000-000e-7756-8e6b-6e6f776e0000/redeliver" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:redeliverWebhookDelivery:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    When "bob" sends POST "/api/platform/v1/webhook-deliveries/{delivery}/redeliver" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:redeliverWebhookDelivery:401
  Scenario: Without a session nobody redelivers
    When I send POST "/api/platform/v1/webhook-deliveries/{delivery}/redeliver" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:redeliverWebhookDelivery:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/webhook-deliveries/{delivery}/redeliver" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
