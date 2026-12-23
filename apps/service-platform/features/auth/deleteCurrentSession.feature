Feature: Sign out
  `DELETE /auth/sessions/current` revokes the session of the request at
  once and clears its cookie.

  @smoke @operation:deleteCurrentSession:204
  Scenario: A user signs out and the session stops working
    Given an organization "acme" with the owner "alice"
    And "mallory" has a copy of the cookies of "alice"
    When "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the response clears the cookie "__Host-fundus_session"
    And the response sets the cookie "__Host-fundus_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"
    When "mallory" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  @operation:deleteCurrentSession:204
  Scenario: An operator signs out
    Given "olga" is signed in as an operator
    When "olga" sends DELETE "/api/platform/v1/auth/sessions/current"
    Then the response status is 204
    And the response clears the cookie "__Host-fundus_operator_session"
    And the response sets the cookie "__Host-fundus_operator_session" with "Path=/; HttpOnly; Secure; SameSite=Lax"

  @operation:deleteCurrentSession:401
  Scenario: Signing out without a session is unauthenticated
    Given an organization "acme" with the owner "alice"
    When I send DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema

  @operation:deleteCurrentSession:429
  Scenario: Requests per client are limited
    Given an organization "acme" with the owner "alice"
    And "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema

  @operation:deleteCurrentSession:412
  Scenario: Revoking needs no If-Match, but a stale one is refused
    Given an organization "acme" with the owner "alice"
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteCurrentSession:204
  Scenario: The current ETag is accepted
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 204
