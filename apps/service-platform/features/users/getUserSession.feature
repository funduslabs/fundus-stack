Feature: Get one session of a user
  Users read their own sessions, admins anyone's, with the `ETag`. A
  session that ended is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "bob" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    And I remember the response value "/data/id" as "bobSession"

  @operation:getUserSession:200
  Scenario: A user reads their own session
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{bobSession}"
    And the response value "/data/attributes/isCurrent" is "true"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getUserSession:200
  Scenario: An owner reads a member's session
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isCurrent" is "false"

  @operation:getUserSession:403
  Scenario: A member does not read another user's session
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:getUserSession:404
  Scenario: A session that ended is not found
    Given "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getUserSession:401
  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 401

  @operation:getUserSession:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 429
