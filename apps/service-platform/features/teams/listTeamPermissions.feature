Feature: List the permissions given to a team
  Admins with `platform.view_access` see the permissions given to a team
  directly, each with `meta.shouldIncludeSubteams`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" gave the permission "platform.manage_teams" to the team "platform" in "acme"

  @operation:listTeamPermissions:200
  Scenario: An owner lists the permissions of a team
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "platform.manage_teams"
    And the response value "/data/0/meta/shouldIncludeSubteams" is "false"
    And the response matches the documented schema

  @operation:listTeamPermissions:200
  Scenario: Permissions are paged
    Given "alice" gave the permission "platform.view_access" to the team "platform" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions?page[size]=1" to tenant "acme"
    Then the response lists 1 resource
    And I remember the response value "/data/0/id" as "first"
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists 1 resource
    And the response does not list the resource "{first}"
    And the response value "/links/next" is "null"
    And I remember the response value "/links/prev" as "prev"
    When "alice" sends GET "{prev}" to tenant "acme"
    Then the response lists the resource "{first}"
    And the response matches the documented schema

  @operation:listTeamPermissions:403
  Scenario: A member without platform.view_access gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:listTeamPermissions:404
  Scenario: An unknown team is not found
    When "alice" sends GET "/api/platform/v1/organization/teams/01900000-0003-7756-8e6b-6e6f776e0000/relationships/permissions" to tenant "acme"
    Then the response status is 404

  @operation:listTeamPermissions:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:listTeamPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
