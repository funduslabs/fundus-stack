Feature: Count the unused recovery codes of an authenticator app
  Users see how many recovery codes of their own active apps are left.

  Background:
    Given an organization "acme" that requires MFA with the owner "alice"
    And "alice" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/0/id" as "factor"

  @operation:getUserMfaRecoveryCodes:200
  Scenario: A user counts its recovery codes
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors/{factor}/recovery-codes" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/remaining" is "10"
    And the response value "/data/relationships/mfaFactor/data/id" is "{factor}"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getUserMfaRecoveryCodes:404
  Scenario: A pending app has no recovery codes
    Given the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "kind": "totp", "name": "Spare phone" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    And I remember the response value "/data/id" as "pending"
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors/{pending}/recovery-codes" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:getUserMfaRecoveryCodes:404
  Scenario: Another user's recovery codes are not found
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/auth/mfa-factors/{factor}/recovery-codes" to tenant "acme"
    Then the response status is 404

  @operation:getUserMfaRecoveryCodes:401
  Scenario: Without a session nothing is counted
    When I send GET "/api/platform/v1/auth/mfa-factors/{factor}/recovery-codes" to tenant "acme"
    Then the response status is 401

  @operation:getUserMfaRecoveryCodes:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors/{factor}/recovery-codes" to tenant "acme"
    Then the response status is 429
