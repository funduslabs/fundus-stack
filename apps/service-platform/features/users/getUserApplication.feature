Feature: Get an application a user has authorised

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "Claude" is registered in "acme"
    And "alice" signed in to the application "Claude" with the scope "openid" in "acme"

  @operation:getUserApplication:200
  Scenario: A user reads one of their authorised applications
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{Claude.clientId}"
    And the response value "/data/attributes/access" is "[]"
    And the response value "/data/relationships/user/data/id" is "{alice.id}"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getUserApplication:404
  Scenario: An application not authorised is not found
    Given the application "Cursor" is registered in "acme"
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Cursor.clientId}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:getUserApplication:403
  Scenario: A member does not see another user's
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getUserApplication:401
  Scenario: Without a credential
    When I send GET "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 401

  @operation:getUserApplication:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/authorized-applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 429
