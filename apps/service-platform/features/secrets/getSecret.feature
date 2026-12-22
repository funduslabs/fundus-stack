Feature: Read a secret without its value
  Whoever holds a right on its folder reads the metadata, with their own
  rights on the secret. Only `revealSecret` returns the value.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"

  @operation:getSecret:200
  Scenario: An owner reads the metadata
    When "alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "DB_PASSWORD"
    And the response value "/data/relationships/folder/data/id" is "{folder.payments}"
    And the response value "/meta/rights/1" is "write"
    And the response has no value "/data/attributes/value"
    And the response does not contain "test-value"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getSecret:200
  Scenario: It says who changed it last, until that user is deleted
    When "alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response value "/data/relationships/updatedBy/data/type" is "users"
    And the response value "/data/relationships/updatedBy/data/id" is "{alice.id}"
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "description": "Changed" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/updatedBy/data/id" is "{bob.id}"
    And the response matches the documented schema
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And "alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme" until the response value "/data/relationships/updatedBy/data" is "null"
    And the response matches the documented schema

  @operation:getSecret:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getSecret:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getSecret:404
  Scenario: An unknown secret is not found
    When "alice" sends GET "/api/platform/v1/secrets/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getSecret:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
