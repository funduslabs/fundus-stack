Feature: Read the current session
  `GET /auth/sessions/current` shows the session of the request: a user's
  session on the tenant host, an operator's on the operator address.

  @smoke @operation:getCurrentSession:200
  Scenario: A user reads the session
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response body contains:
      """
      {
        "data": {
          "type": "sessions",
          "attributes": { "principalType": "user", "email": "{alice.email}", "method": "email_code", "hasMfa": false, "isCurrent": true }
        }
      }
      """

  @operation:getCurrentSession:200
  Scenario: Sparse fieldsets keep only the requested attributes
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/auth/sessions/current?fields[sessions]=hasMfa" to tenant "acme"
    Then the response status is 200
    And the response body contains:
      """
      { "data": { "attributes": { "hasMfa": false } } }
      """

  @operation:getCurrentSession:200
  Scenario: An operator reads the session on the operator address
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/auth/sessions/current"
    Then the response status is 200
    And the response matches the documented schema
    And the response body contains:
      """
      { "data": { "attributes": { "principalType": "operator", "email": "{olga.email}", "hasMfa": true }, "relationships": { "user": { "data": null } } } }
      """

  @operation:getCurrentSession:401
  Scenario: A request without a session is unauthenticated
    Given an organization "acme" with the owner "alice"
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getCurrentSession:404
  Scenario: A host without a tenant is not found
    Given an organization "acme" with the owner "alice"
    And the request header "Host" is "nobody-{scenario}.platform.test"
    When "alice" sends GET "/api/platform/v1/auth/sessions/current"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getCurrentSession:429
  Scenario: Requests per client are limited
    Given an organization "acme" with the owner "alice"
    And "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
