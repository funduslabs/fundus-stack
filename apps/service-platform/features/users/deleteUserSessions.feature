Feature: Revoke all of a user's sessions
  Signs a user out everywhere: users do it for their other devices (their
  own current session stays), admins for anyone. Each revoked session
  emits `platform.session.revoked`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:deleteUserSessions:204
  Scenario: A user signs out its other devices
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.session.revoked"
    And "bobPhone" has a copy of the cookies of "bob"
    And "bob" signs in to "acme" again
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.session.revoked"
    And the delivery value "/data/reason" is "revoked"
    When "bobPhone" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200

  @operation:deleteUserSessions:204
  Scenario: An owner signs a user out everywhere
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 204
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserSessions:403
  Scenario: A member cannot sign out another user
    When "bob" sends DELETE "/api/platform/v1/organization/users/{alice.id}/sessions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200

  @operation:deleteUserSessions:401
  Scenario: Without a session nothing is revoked
    When I send DELETE "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserSessions:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 429
