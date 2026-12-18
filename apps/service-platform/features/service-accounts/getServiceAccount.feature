Feature: Get a service account
  Whoever holds `platform.view_directory` reads a service account; the
  account reads itself. Its roles, permissions and effective permissions
  are included for the account itself and with `platform.view_access`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_access"
    And the organization "acme" has the service account "other"
    And "alice" created the team "bots" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "service-accounts", "id": "{robot.id}" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{bots.id}/relationships/members" to tenant "acme"

  @operation:getServiceAccount:200
  Scenario: An owner reads a service account with everything related
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}?include=owner,teams,roles,permissions,effectivePermissions" to tenant "acme"
    Then the response status is 200
    And the response has the header "ETag"
    And the response value "/data/relationships/teams/data/0/id" is "{bots.id}"
    And the response value "/data/relationships/permissions/data/0/id" is "platform.view_access"
    And the response value "/data/relationships/effectivePermissions/data/0/id" is "platform.view_access"
    And the response matches the documented schema

  @operation:getServiceAccount:200
  Scenario: A service account reads itself
    When "robot" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}?include=effectivePermissions" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{robot.id}"
    And the response value "/data/relationships/effectivePermissions/data/0/id" is "platform.view_access"

  @operation:getServiceAccount:200
  Scenario: A member sees the account but not its access
    When "bob" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}?include=roles,teams" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/teams/data/0/id" is "{bots.id}"
    And the response has no value "/data/relationships/roles/data"

  @operation:getServiceAccount:403
  Scenario: A service account does not see another one
    When "other" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getServiceAccount:404
  Scenario: An unknown service account is not found
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/01900000-0004-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404

  @operation:getServiceAccount:401
  Scenario: Without a credential nothing is read
    When I send GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 401

  @operation:getServiceAccount:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 429
