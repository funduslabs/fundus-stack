Feature: Rotate the signing secret of a webhook subscription
  Admins with `platform.manage_webhooks` give a subscription a new secret,
  shown once. Deliveries are signed with the new and the old secret until
  the overlap (`durations.webhookSecretOverlap`, 3 s in tests) ends, then
  with the new one only. `platform.webhook_subscription.secret_rotated` is emitted.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.webhook_subscription.*, platform.team.created"

  @operation:rotateSecretWebhookSubscription:200
  @event:platform.webhook_subscription.secret_rotated
  Scenario: The old secret keeps signing during the overlap
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions/{webhookSubscription}/rotate-secret" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{webhookSubscription}"
    And the response value "/meta/credential" matches "^whsec_"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/meta/credential" as "newSecret"
    And the value "newSecret" differs from the value "webhookSecret"
    And the webhook receiver receives a delivery of "platform.webhook_subscription.secret_rotated"
    And the delivery value "/data/webhookSubscriptionId" is "{webhookSubscription}"
    And the delivery is signed with the secret "{newSecret}"
    And the delivery is signed with the secret "{webhookSecret}"
    When 4 seconds pass
    And "alice" created the team "later" in "acme"
    Then the webhook receiver receives a delivery of "platform.team.created"
    And the delivery is signed with the secret "{newSecret}"
    And the delivery is not signed with the secret "{webhookSecret}"

  @operation:rotateSecretWebhookSubscription:200
  Scenario: The secret is never shown again
    Given "alice" sends POST "/api/platform/v1/webhook-subscriptions/{webhookSubscription}/rotate-secret" to tenant "acme"
    When "alice" sends GET "/api/platform/v1/webhook-subscriptions/{webhookSubscription}" to tenant "acme"
    Then the response has no value "/meta"
    And the response has no value "/data/attributes/secret"

  @operation:rotateSecretWebhookSubscription:404
  Scenario: An unknown subscription is not found
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions/01900000-000f-7756-8e6b-6e6f776e0000/rotate-secret" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:rotateSecretWebhookSubscription:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    When "bob" sends POST "/api/platform/v1/webhook-subscriptions/{webhookSubscription}/rotate-secret" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:rotateSecretWebhookSubscription:200 @operation:rotateSecretWebhookSubscription:409
  Scenario: A retry while the first rotation still runs is a conflict
    Given SpiceDB stops answering
    And the request header "Idempotency-Key" is "rotate-{scenario}"
    When "alice" starts sending POST "/api/platform/v1/webhook-subscriptions/{webhookSubscription}/rotate-secret" to tenant "acme"
    And 300 milliseconds pass
    Given the request header "Idempotency-Key" is "rotate-{scenario}"
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions/{webhookSubscription}/rotate-secret" to tenant "acme"
    Then the response status is 409
    And the response is the error "idempotency_key_in_use"
    And the response matches the documented schema
    When SpiceDB answers again
    Then the request I started answers 200

  @operation:rotateSecretWebhookSubscription:401
  Scenario: Without a session nobody rotates
    When I send POST "/api/platform/v1/webhook-subscriptions/{webhookSubscription}/rotate-secret" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:rotateSecretWebhookSubscription:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/webhook-subscriptions/{webhookSubscription}/rotate-secret" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
