Feature: Get a user
  Members read every user of their organization (`user#view`): a user
  itself always, others with `platform.view_directory` (`403` without
  it). A user that does not exist, or was deleted, is `404`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:getUser:200
  Scenario: A member reads another user
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/type" is "users"
    And the response value "/data/id" is "{alice.id}"
    And the response value "/data/attributes/email" is "{alice.email}"
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/isMfaEnabled" is "false"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getUser:200
  Scenario: A user reads itself with sparse fieldsets
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}?fields[users]=displayName" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/displayName" is "bob"
    And the response has no value "/data/attributes/email"

  @operation:getUser:200
  Scenario: An authenticator app shows as isMfaEnabled
    Given an organization "globex" that requires MFA with the owner "gary"
    When "gary" sends GET "/api/platform/v1/organization/users/{gary.id}" to tenant "globex"
    Then the response status is 200
    And the response value "/data/attributes/isMfaEnabled" is "true"

  @operation:getUser:404
  Scenario: An unknown user is not found
    When "alice" sends GET "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f{scenario}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getUser:403
  @operation:getUser:200
  Scenario: A member whose role lost platform.view_directory reads only itself
    Given I remember the member role of "acme" as "memberRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    And the response status is 200
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200

  @operation:getUser:401
  Scenario: Without a session no user is shown
    When I send GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getUser:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema

  @operation:getUser:200
  Scenario: A user comes with its roles, permissions and teams when included
    Given the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    And "alice" added "carol" to the team "platform" in "acme"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "carol" in "acme"
    And I remember the admin role of "acme" as "adminRole"
    When "alice" sends GET "/api/platform/v1/organization/users/{carol.id}?include=roles,permissions,effectivePermissions,teams,unknown" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/roles/data/0/id" is "{adminRole}"
    And the response value "/data/relationships/permissions/data/0/id" is "notes.use"
    And the response value "/data/relationships/teams/data/0/id" is "{platform.id}"
    And the response has the value "/data/relationships/effectivePermissions/data/9"
    And the response has the value "/included/0/id"
    And the response matches the documented schema

  @operation:getUser:200
  Scenario: Access of another user is shown only with platform.view_access
    Given the organization "acme" has the admin "carol"
    When "bob" sends GET "/api/platform/v1/organization/users/{carol.id}?include=roles,effectivePermissions" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/relationships/roles"
    And the response has no value "/data/relationships/effectivePermissions"
