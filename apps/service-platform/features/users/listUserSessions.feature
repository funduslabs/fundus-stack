Feature: List a user's sessions
  Users see their own browser sessions that have not ended, the caller's
  marked `current`; admins with `platform.manage_users` (owners for now)
  see anyone's. Anyone else is refused with `403`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:listUserSessions:200
  Scenario: A user lists its own sessions
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/attributes/isCurrent" is "true"
    And the response value "/data/0/relationships/user/data/id" is "{bob.id}"
    And the response matches the documented schema

  @operation:listUserSessions:200
  Scenario: Sessions are sorted and only the caller's is current
    Given "bobPhone" has a copy of the cookies of "bob"
    And "bob" signs in to "acme" again
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions?sort=-createdAt" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response value "/data/0/attributes/isCurrent" is "true"
    And the response value "/data/1/attributes/isCurrent" is "false"

  @operation:listUserSessions:200
  Scenario: An owner lists another user's sessions
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/attributes/isCurrent" is "false"

  @operation:listUserSessions:403
  Scenario: A member does not see the sessions of another user
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}/sessions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:listUserSessions:404
  Scenario: An unknown user is not found
    When "alice" sends GET "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f776e0000/sessions" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:listUserSessions:400
  Scenario: An unknown sort field is refused
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions?sort=email" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listUserSessions:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 401

  @operation:listUserSessions:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 429
