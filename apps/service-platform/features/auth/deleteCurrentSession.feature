Feature: Sign out
  `DELETE /auth/sessions/current` revokes the session of the request at
  once and clears its cookie.

  Scenario: A user signs out and the session stops working
    Given an organization "acme" with the owner "alice"
    And "mallory" has a copy of the cookies of "alice"
    When "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the response clears the cookie "fundus_session"
    When "mallory" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  Scenario: An operator signs out
    Given "olga" is signed in as an operator
    When "olga" sends DELETE "/api/platform/v1/auth/sessions/current"
    Then the response status is 204
    And the response clears the cookie "fundus_operator_session"

  Scenario: Signing out without a session is unauthenticated
    Given an organization "acme" with the owner "alice"
    When I send DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema

  Scenario: Requests per client are limited
    Given an organization "acme" with the owner "alice"
    And "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
