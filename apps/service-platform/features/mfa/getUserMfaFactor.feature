Feature: Get one of your authenticator apps
  A user reads one of their own authenticator apps, with its `ETag`.
  Someone else's app is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Work phone" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "factor"

  @operation:getUserMfaFactor:200
  Scenario: A user reads an authenticator app
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{factor}"
    And the response value "/data/attributes/name" is "Work phone"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getUserMfaFactor:404
  Scenario: Someone else's app is not found
    When "bob" sends GET "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getUserMfaFactor:401
  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 401

  @operation:getUserMfaFactor:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors/{factor}" to tenant "acme"
    Then the response status is 429
