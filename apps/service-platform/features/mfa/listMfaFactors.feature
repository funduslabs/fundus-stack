Feature: List your authenticator apps
  Users list their own authenticator apps, with the session cookie only.

  Background:
    Given an organization "acme" that requires MFA with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:listMfaFactors:200
  Scenario: A user lists its own authenticator apps
    When "bob" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/attributes/kind" is "totp"
    And the response value "/data/0/attributes/status" is "active"
    And the response has the value "/data/0/attributes/lastUsedAt"
    And the response matches the documented schema

  @operation:listMfaFactors:200
  Scenario: Only the apps of the caller are listed
    When "alice" sends GET "/api/platform/v1/auth/mfa-factors?fields[mfa-factors]=name" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response has no value "/data/0/attributes/status"

  @operation:listMfaFactors:400
  Scenario: An invalid page size is refused
    When "bob" sends GET "/api/platform/v1/auth/mfa-factors?page[size]=0" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:listMfaFactors:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response status is 401

  @operation:listMfaFactors:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/auth/mfa-factors" to tenant "acme"
    Then the response status is 429
