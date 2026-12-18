Feature: Get a webhook subscription
  Admins with `platform.manage_webhooks` read one subscription, with an
  ETag for later changes. The secret is never shown again; a missing
  subscription, or any without the permission, is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.*, platform.team.created"

  @operation:getWebhookSubscription:200
  Scenario: An owner reads a subscription
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{webhookSubscription}"
    And the response value "/data/attributes/url" is "{webhookReceiver}"
    And the response value "/data/attributes/eventTypes" is "[\"platform.user.*\",\"platform.team.created\"]"
    And the response value "/data/attributes/status" is "active"
    And the response has no value "/data/attributes/secret"
    And the response has no value "/meta"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getWebhookSubscription:200
  Scenario: Sparse fieldsets keep the ETag of the whole subscription
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    And I remember the response header "ETag" as "full"
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}?fields[webhook-subscriptions]=status" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/attributes/url"
    And the response header "ETag" is "{full}"

  @operation:getWebhookSubscription:404
  Scenario: An unknown subscription is not found
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getWebhookSubscription:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:getWebhookSubscription:401
  Scenario: Without a session nobody reads it
    When I send GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getWebhookSubscription:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
