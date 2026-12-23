Feature: Update, disable or enable a webhook subscription
  Admins with `platform.manage_webhooks` change a subscription's endpoint,
  description and event types, or disable and enable it, with the ETag
  they last read. Changes emit `platform.webhook_subscription.updated`; disabling
  also emits `platform.webhook_subscription.disabled`, and a disabled subscription
  receives nothing: deliveries already queued for it are not attempted any more.
  The owner's `platform.user.created` of creating the organization may still
  reach a subscription made right after it, so the steps tell users apart by
  `/data/userId`.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed "{webhookReceiver}/watcher" of tenant "acme" to "platform.webhook_subscription.*" as "watcher"
    And "alice" subscribed "{webhookReceiver}/hook" of tenant "acme" to "platform.user.*" as "hook"
    And "alice" sends GET "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:updateWebhookSubscription:200
  Scenario: An owner changes the endpoint and the event types
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "url": "{webhookReceiver}/moved", "description": "SIEM", "eventTypes": ["platform.team.*"] } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/url" is "{webhookReceiver}/moved"
    And the response value "/data/attributes/description" is "SIEM"
    And the response value "/data/attributes/eventTypes" is "[\"platform.team.*\"]"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.webhook_subscription.updated" whose "/data/webhookSubscriptionId" is "{hook}"
    And the delivery value "/data/changed" is "[\"url\",\"description\",\"eventTypes\"]"
    Given "alice" created the team "moved" in "acme"
    Then the webhook receiver receives a delivery of "platform.team.created" at "/moved"

  @operation:updateWebhookSubscription:200
  Scenario: A disabled subscription receives nothing until it is enabled again
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "disabled"
    And the response value "/data/attributes/disabledReason" is "manual"
    And the webhook receiver receives a delivery of "platform.webhook_subscription.disabled" whose "/data/webhookSubscriptionId" is "{hook}"
    And the delivery value "/data/reason" is "manual"
    And I remember the response header "ETag" as "disabled"
    Given the organization "acme" has the member "bob"
    Then the webhook receiver receives no delivery of "platform.user.created" whose "/data/userId" is "{bob.id}"
    Given the request header "If-Match" is "{disabled}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/disabledReason" is "null"
    Given the organization "acme" has the member "carol"
    Then the webhook receiver receives a delivery of "platform.user.created" whose "/data/userId" is "{carol.id}"

  @operation:updateWebhookSubscription:200
  @event:platform.user.created
  Scenario: A delivery on its way when the subscription is disabled is not attempted again
    Given the webhook receiver holds its answers at "/hook"
    And the organization "acme" has the member "bob"
    And the webhook receiver receives a delivery of "platform.user.created" whose "/data/userId" is "{bob.id}"
    And I remember the delivery value "/id" as "bobEvent"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 200
    Given the webhook receiver answers the held requests at "/hook" with 503
    When "alice" sends GET "/api/platform/v1/webhook-deliveries?filter[subscription]={hook}&filter[eventType]=platform.user.created" to tenant "acme" until the response value "/data/0/attributes/status" is "dead"
    Then the response value "/data/0/attributes/eventId" is "{bobEvent}"
    And the response value "/data/0/attributes/attempts" is "1"

  @operation:updateWebhookSubscription:200
  @event:platform.webhook_subscription.updated
  Scenario: Nothing changed emits nothing
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "eventTypes": ["platform.user.*"] } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the webhook receiver receives no delivery of "platform.webhook_subscription.updated"

  @operation:updateWebhookSubscription:422
  Scenario: A metadata address is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "url": "http://169.254.169.254/latest/meta-data" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

  @operation:updateWebhookSubscription:422
  Scenario: An event type that is none is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "eventTypes": ["*", "user."] } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/eventTypes/1"

  @operation:updateWebhookSubscription:422
  Scenario: Event types of a product that is not enabled for the organization are refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "eventTypes": ["notes.notebook.created"] } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/eventTypes/0"

  @operation:updateWebhookSubscription:422
  Scenario: A document for another subscription is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{watcher}", "attributes": { "description": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"

  @operation:updateWebhookSubscription:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "description": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateWebhookSubscription:428
  Scenario: A change without If-Match is refused
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "description": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateWebhookSubscription:404
  Scenario: An unknown subscription is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "01900000-000f-7756-8e6b-6e6f776e0000", "attributes": { "description": "x" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateWebhookSubscription:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "status": "disabled" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:updateWebhookSubscription:401
  Scenario: Without a session nobody changes it
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "status": "disabled" } } }
      """
    When I send PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateWebhookSubscription:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "id": "{hook}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/webhook-subscriptions/{hook}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
