Feature: Revoke one session
  Revokes one session of a user at once: the browser is signed out at its
  next request. Revoking your own current session signs you out.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "bob" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    And I remember the response value "/data/id" as "bobSession"

  @operation:deleteUserSession:204
  @event:platform.session.revoked
  Scenario: An owner revokes a session of a user
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.session.revoked"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.session.revoked"
    And the delivery value "/data/sessionId" is "{bobSession}"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserSession:204
  Scenario: Revoking your own current session signs you out
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 204
    And the response clears the cookie "__Host-fundus_session"
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserSession:204 @operation:deleteUserSession:404
  Scenario: A revoked session is not found
    Given "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteUserSession:404
  Scenario: A session under another user's id is not found
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 404
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200

  @operation:deleteUserSession:403
  Scenario: A member cannot revoke another user's session
    Given "alice" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    And I remember the response value "/data/id" as "aliceSession"
    When "bob" sends DELETE "/api/platform/v1/organization/users/{alice.id}/sessions/{aliceSession}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteUserSession:401
  Scenario: Without a session nothing is revoked
    When I send DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserSession:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 429

  @operation:deleteUserSession:412
  Scenario: Revoking needs no If-Match, but a stale one is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteUserSession:204
  Scenario: The current ETag is accepted
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions/{bobSession}" to tenant "acme"
    Then the response status is 204
