Feature: Delete a webhook subscription
  Admins with `platform.manage_webhooks` delete a subscription with the
  ETag they last read; its delivery log goes with it and
  `platform.webhook_subscription.deleted` is emitted.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed "{webhookReceiver}/watcher" of tenant "acme" to "platform.webhook_subscription.deleted" as "watcher"
    And "alice" subscribed "{webhookReceiver}/hook" of tenant "acme" to "*" as "hook"
    And "alice" sends GET "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  Scenario: An owner deletes a subscription and its deliveries
    Given the webhook receiver receives a delivery of "platform.webhook_subscription.created" at "/hook"
    And "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[subscription]={hook}" to tenant "acme" until the response value "/data/0/attributes/status" is "succeeded"
    And I remember the response value "/data/0/id" as "delivery"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.webhook_subscription.deleted" whose "/data/webhookSubscriptionId" is "{hook}"
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 404
    When "alice" sends GET "/api/platform/v1/webhook-deliveries/{delivery}" to tenant "acme"
    Then the response status is 404

  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  Scenario: Deleting without If-Match is refused
    When "alice" sends DELETE "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  Scenario: An unknown subscription is not found
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/webhook-subscriptions/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  Scenario: Without a session nobody deletes it
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
