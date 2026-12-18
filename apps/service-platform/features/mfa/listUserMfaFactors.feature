Feature: List the authenticator apps of a user
  Admins with `platform.manage_users` list the authenticator apps of any
  user to find the one to reset. Everybody else lists their own at
  `GET /auth/mfa-factors`.

  Background:
    Given an organization "acme" that requires MFA with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:listUserMfaFactors:200
  Scenario: An owner lists another user's authenticator apps
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa-factors?fields[mfa-factors]=name" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response has no value "/data/0/attributes/status"
    And the response matches the documented schema

  @operation:listUserMfaFactors:403
  Scenario: A member without the permission is refused
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}/mfa-factors" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listUserMfaFactors:404
  Scenario: An unknown user is not found
    When "alice" sends GET "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f776e0000/mfa-factors" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listUserMfaFactors:400
  Scenario: An invalid page size is refused
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa-factors?page[size]=0" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:listUserMfaFactors:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/users/{bob.id}/mfa-factors" to tenant "acme"
    Then the response status is 401

  @operation:listUserMfaFactors:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/mfa-factors" to tenant "acme"
    Then the response status is 429
