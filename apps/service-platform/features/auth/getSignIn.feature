Feature: Read a sign-in
  `GET /auth/sign-ins/{id}` lets the login screen resume after a reload.
  Only the browser that started the sign-in reads it; any other client
  gets `404`.

  Background:
    Given an organization "acme" with the owner "alice"
    And I started a sign-in of "alice" to tenant "acme"

  @operation:getSignIn:200
  Scenario: The browser that started the sign-in reads its state
    When I send GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "code_sent"
    And the response value "/data/attributes/attemptsRemaining" is "5"
    And the response has the header "ETag"

  @operation:getSignIn:200
  Scenario: Sparse fieldsets keep only the requested attributes
    When I send GET "/api/platform/v1/auth/sign-ins/{signIn}?fields[sign-ins]=status" to tenant "acme"
    Then the response status is 200
    And the response body contains:
      """
      { "data": { "type": "sign-ins", "attributes": { "status": "code_sent" } } }
      """
    And the response matches the documented schema

  @replica
  @operation:getSignIn:200
  Scenario: A sign-in past its code's lifetime is expired
    Given the service runs with the setting "platform.durations.signInCode" set to "5s"
    And I started a sign-in of "alice" to tenant "acme"
    When 6 seconds pass
    And I send GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "expired"

  @operation:getSignIn:404
  Scenario: Another browser does not find the sign-in
    When "alice" sends GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getSignIn:404
  Scenario: An unknown sign-in is not found
    When I send GET "/api/platform/v1/auth/sign-ins/01900000-0005-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404

  @operation:getSignIn:404 @operation:getSignIn:429
  Scenario: Requests per client are limited
    Given I have used up my rate limit
    When I send GET "/api/platform/v1/auth/sign-ins/{signIn}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
