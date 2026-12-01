Feature: List a user's authenticator apps
  Users list their own authenticator apps; admins list anyone's to find
  the one to reset. For other users the list is empty.

  Background:
    Given an organization "acme" that requires MFA with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: A user lists its own authenticator apps
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/attributes/kind" is "totp"
    And the response value "/data/0/attributes/status" is "active"
    And the response has the value "/data/0/attributes/lastUsedAt"
    And the response matches the documented schema

  Scenario: An owner lists another user's authenticator apps
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa?fields[mfa-factors]=name" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response has no value "/data/0/attributes/status"

  Scenario: A member sees no authenticator apps of another user
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}/mfa" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  Scenario: An invalid page size is refused
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa?page[size]=0" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa" to tenant "acme"
    Then the response status is 429
