Feature: Take permissions from a user
  Admins with `platform.manage_access` take permissions given directly;
  what the user holds through roles or teams stays.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And "alice" gave the permission "platform.manage_teams" to "bob" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.manage_teams" } ] }
      """

  @operation:deleteUserPermissions:204
  @event:platform.permission.unassigned
  Scenario: A user loses a permission given directly
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.permission.unassigned"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.permission.unassigned" whose "/data/subjectId" is "{bob.id}"
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403

  @operation:deleteUserPermissions:204
  Scenario: A permission held through a role stays
    Given "alice" created the role "TeamAdmins" with the permissions "platform.manage_teams" in "acme"
    And "alice" gave the role "TeamAdmins" to "bob" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.manage_teams" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201

  @operation:deleteUserPermissions:403
  Scenario: A permission the caller does not hold cannot be taken
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "carol" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:deleteUserPermissions:403
  Scenario: A member without platform.manage_access gets forbidden
    When "bob" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:deleteUserPermissions:401
  Scenario: Without a session nothing is taken
    When I send DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
