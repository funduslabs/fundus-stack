Feature: Subscribe an endpoint to events
  Admins with `platform.manage_webhooks` (owners for now) subscribe an
  endpoint to event types of their organization. Deliveries leave through
  the way out of the gateway, which decides what they reach, so only
  endpoints on loopback, link-local or metadata addresses are refused; a
  private address passes (the webhook receiver runs on one). The signing secret is
  returned once; every matching event is posted to the endpoint, signed
  with it (Standard Webhooks), and retried while the endpoint fails.
  Event types of a product need the product to be enabled for the organization.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:createWebhookSubscription:201
  Scenario: An owner subscribes and receives the subscription's own event
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "description": "SIEM", "eventTypes": ["platform.webhook_subscription.*"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 201
    And the response value "/data/type" is "webhook-subscriptions"
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/eventTypes" is "[\"platform.webhook_subscription.*\"]"
    And the response has the value "/meta/credential"
    And the response has no value "/data/attributes/secret"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "subscription"
    And I remember the response value "/meta/credential" as "secret"
    And the webhook receiver receives a delivery of "platform.webhook_subscription.created"
    And the delivery value "/data/webhookSubscriptionId" is "{subscription}"
    And the delivery object "" has only the members "actor,audience,data,id,occurredAt,tenantId,type"
    And the delivery is signed with the secret "{secret}"

  @operation:createWebhookSubscription:201
  Scenario: A failing endpoint gets the delivery again with the same webhook-id
    Given the webhook receiver answers 500
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.webhook_subscription.created"
    Then the webhook receiver receives a delivery of "platform.webhook_subscription.created"
    Given the webhook receiver answers 204
    Then the webhook receiver receives 2 deliveries of "platform.webhook_subscription.created" with the same webhook-id
    And the delivery is signed with the secret "{webhookSecret}"

  @operation:createWebhookSubscription:201
  Scenario: A disabled subscription receives nothing
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["*"], "status": "disabled" } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "disabled"
    And the response value "/data/attributes/disabledReason" is "manual"
    And the webhook receiver receives no delivery of "platform.webhook_subscription.created"

  @operation:createWebhookSubscription:422
  Scenario: An endpoint that is no http URL is refused
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "ftp://example.com/hook", "eventTypes": ["*"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

  @operation:createWebhookSubscription:422
  Scenario Outline: An endpoint on an address no installation reaches is refused (<url>)
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "<url>", "eventTypes": ["*"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"

    Examples:
      | url                                     |
      | http://127.0.0.1/hook                   |
      | http://[::1]/hook                       |
      | http://169.254.169.254/latest/meta-data |

  @operation:createWebhookSubscription:201
  Scenario: An endpoint on a private address passes, for the gateway decides what it reaches
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "http://10.0.0.5/hook", "eventTypes": ["*"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema

  @operation:createWebhookSubscription:422
  Scenario: An event type that is none is refused
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["platform.user.*", "User Deactivated"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/eventTypes/1"

  @operation:createWebhookSubscription:422
  Scenario: Event types of a product that is not enabled for the organization are refused
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["platform.user.*", "notes.*"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/eventTypes/1"

  @operation:createWebhookSubscription:400
  Scenario: A subscription without event types is rejected
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": [] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source pointer is "/data/attributes/eventTypes"
    And the response matches the documented schema

  @operation:createWebhookSubscription:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["*"] } } }
      """
    When "bob" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createWebhookSubscription:201 @operation:createWebhookSubscription:409
  Scenario: A retry while the first request still runs is a conflict
    Given SpiceDB stops answering
    And the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["*"] } } }
      """
    When "alice" starts sending POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    And 300 milliseconds pass
    Given the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["*"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 409
    And the response is the error "idempotency_key_in_use"
    And the response matches the documented schema
    When SpiceDB answers again
    Then the request I started answers 201

  @operation:createWebhookSubscription:401
  Scenario: Without a session nobody subscribes
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["*"] } } }
      """
    When I send POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:createWebhookSubscription:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "{webhookReceiver}", "eventTypes": ["*"] } } }
      """
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
