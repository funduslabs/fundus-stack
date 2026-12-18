Feature: List webhook subscriptions
  Admins with `platform.manage_webhooks` list the organization's
  subscriptions, oldest first by default, filtered by status. Without the
  permission the list is empty. Secrets are never listed.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed "{webhookReceiver}/first" of tenant "acme" to "platform.user.*" as "first"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}/second", "eventTypes": ["*"], "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    And I remember the response value "/data/id" as "second"

  @operation:listWebhookSubscriptions:200
  Scenario: An owner lists the subscriptions, oldest first
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{first},{second}" in this order
    And the response has no value "/data/0/attributes/secret"
    And the response matches the documented schema

  @operation:listWebhookSubscriptions:200
  Scenario: Newest first and only disabled ones
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions?sort=-createdAt" to tenant "acme"
    Then the response lists the resources "{second},{first}" in this order
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions?filter[status]=disabled&fields[webhook-subscriptions]=status" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{second}" in this order
    And the response value "/data/0/attributes/status" is "disabled"
    And the response has no value "/data/0/attributes/url"

  @operation:listWebhookSubscriptions:200
  Scenario: Pages follow each other
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions?page[size]=1" to tenant "acme"
    Then the response lists the resources "{first}" in this order
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "{second}" in this order

  @operation:listWebhookSubscriptions:403
  Scenario: A member without the permission is refused
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listWebhookSubscriptions:400
  Scenario: An unknown sort field is a bad request
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions?sort=url" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listWebhookSubscriptions:401
  Scenario: Without a session nobody lists
    When I send GET "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listWebhookSubscriptions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
