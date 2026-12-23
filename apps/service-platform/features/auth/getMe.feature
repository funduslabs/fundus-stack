Feature: The calling user
  `GET /auth/me` answers the user behind the credential; its id is the
  `{id}` of the user's own resources under `/organization/users/{id}`.

  @smoke @operation:getMe:200
  Scenario: A user reads itself
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response body contains:
      """
      { "data": { "type": "users", "attributes": { "email": "{alice.email}", "displayName": "alice", "status": "active", "isMfaEnabled": false } } }
      """

  @operation:getMe:200
  Scenario: A user with an authenticator app has MFA enabled
    Given an organization "acme" that requires MFA with the owner "alice"
    When "alice" sends GET "/api/platform/v1/auth/me?fields[users]=isMfaEnabled" to tenant "acme"
    Then the response status is 200
    And the response body contains:
      """
      { "data": { "attributes": { "isMfaEnabled": true } } }
      """

  @operation:getMe:200 @operation:getMe:401
  Scenario: A request without a credential is unauthenticated
    Given an organization "acme" with the owner "alice"
    When I send GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getMe:200 @operation:getMe:404
  Scenario: A host without a tenant is not found
    Given an organization "acme" with the owner "alice"
    And the request header "Host" is "nobody-{scenario}.platform.test"
    When "alice" sends GET "/api/platform/v1/auth/me"
    Then the response status is 404
    And the response matches the documented schema

  @operation:getMe:200 @operation:getMe:429
  Scenario: Requests per client are limited
    Given an organization "acme" with the owner "alice"
    And "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema

  @operation:getMe:200
  Scenario: A user sees its effective permissions
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/auth/me?include=effectivePermissions,roles" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/effectivePermissions/data" is "[{\"type\":\"permissions\",\"id\":\"platform.view_directory\"}]"
    And the response value "/data/relationships/roles/data" is "[]"
    And the response value "/included/0/id" is "platform.view_directory"
    And the response matches the documented schema
