Feature: Delete a secret
  Whoever holds `write` on its folder deletes a secret with its value, with
  the ETag they last read. It emits `platform.secret.deleted`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"

  @operation:deleteSecret:204 @event:platform.secret.deleted
  Scenario: An owner deletes a secret
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.*"
    And "alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.secret.deleted" whose "/data/secretId" is "{DB_PASSWORD}"
    And the delivery value "/data/reference" is "secret://payments/DB_PASSWORD"
    And the organization "acme" lists no relationship "secrets/secret:{DB_PASSWORD}#folder@secrets/folder:{folder.payments}"
    When "alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 404

  @operation:deleteSecret:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteSecret:428
  Scenario: A deletion without If-Match is refused
    When "alice" sends DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteSecret:401
  Scenario: Without a session it is refused
    Given the request header "If-Match" is "*"
    When I send DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteSecret:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "use" on the folder "/payments" of "acme"
    And the request header "If-Match" is "*"
    When "bob" sends DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteSecret:404
  Scenario: An unknown secret is not found
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secrets/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteSecret:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
