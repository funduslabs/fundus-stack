Feature: Take permissions from a team
  Admins with `platform.manage_access` take permissions given to a team;
  its members lose them unless they hold them another way.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    And "alice" gave the permission "platform.manage_teams" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.manage_teams" } ] }
      """

  @operation:deleteTeamPermissions:204
  Scenario: The members of a team lose its permission
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.permission.unassigned"
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.permission.unassigned" whose "/data/subjectId" is "{platform.id}"
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403

  @operation:deleteTeamPermissions:403
  Scenario: A permission the caller does not hold cannot be taken
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "carol" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:deleteTeamPermissions:403
  Scenario: A member without platform.manage_access gets forbidden
    When "bob" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:deleteTeamPermissions:401
  Scenario: Without a session nothing is taken
    When I send DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:deleteTeamPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
