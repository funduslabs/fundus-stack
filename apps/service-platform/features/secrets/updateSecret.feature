Feature: Replace the value of a secret
  Whoever holds `write` on its folder replaces the value, which gets a new
  version, or changes the description, with the ETag they last read. The old
  value is kept nowhere. It emits `platform.secret.updated`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"

  @smoke @operation:updateSecret:200 @event:platform.secret.updated
  Scenario: A new value replaces the old one
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.*"
    And "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    And "alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/version" is "2"
    And the response does not contain "new-value-{scenario}"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.secret.updated"
    And the delivery value "/data/secretId" is "{DB_PASSWORD}"
    And the delivery value "/data/version" is "2"
    And the delivery value "/data/changed/0" is "value"
    And the delivery does not contain "new-value-{scenario}"
    And no log of the installation contains "new-value-{scenario}"
    When "alice" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response value "/meta/secret" is "new-value-{scenario}"
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 412

  @operation:updateSecret:200
  Scenario: The description changes without a new version
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "description": "Read-only user" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/description" is "Read-only user"
    And the response value "/data/attributes/version" is "1"

  @operation:updateSecret:400
  Scenario: The name cannot change
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "name": "OTHER" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:updateSecret:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateSecret:422
  Scenario: A document of another secret is refused
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "01900000-0327-7756-8e6b-6e6f776e0000", "attributes": {} } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 422
    And the response matches the documented schema

  @operation:updateSecret:428
  Scenario: A change without If-Match is refused
    Given the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateSecret:401
  Scenario: Without a session it is refused
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When I send PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateSecret:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "reveal" on the folder "/payments" of "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateSecret:404
  Scenario: An unknown secret is not found
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "01900000-0327-7756-8e6b-6e6f776e0000", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateSecret:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value-{scenario}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
