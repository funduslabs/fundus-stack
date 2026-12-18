Feature: List who was given a permission
  Admins with `platform.view_access` see who holds a permission directly,
  not through roles.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.manage_teams" to "bob" in "acme"

  @operation:listPermissionAssignees:200
  Scenario: An owner lists the assignees of a permission
    When "alice" sends GET "/api/platform/v1/organization/permissions/platform.manage_teams/relationships/assignees" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "{bob.id}"
    And the response has the value "/data/0/meta/assignedAt"
    And the response matches the documented schema

  @operation:listPermissionAssignees:200
  Scenario: Assignees are paged
    Given the organization "acme" has the member "carol"
    And "alice" gave the permission "platform.manage_teams" to "carol" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/permissions/platform.manage_teams/relationships/assignees?page[size]=1" to tenant "acme"
    Then the response lists 1 resource
    And I remember the response value "/data/0/id" as "first"
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists 1 resource
    And the response does not list the resource "{first}"
    And I remember the response value "/links/prev" as "prev"
    When "alice" sends GET "{prev}" to tenant "acme"
    Then the response lists the resource "{first}"

  @operation:listPermissionAssignees:200
  Scenario: Permissions held through roles are not listed
    When "alice" sends GET "/api/platform/v1/organization/permissions/platform.manage_users/relationships/assignees" to tenant "acme"
    Then the response lists 0 resources

  @operation:listPermissionAssignees:403
  Scenario: A member without platform.view_access gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/permissions/platform.manage_teams/relationships/assignees" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:listPermissionAssignees:404
  Scenario: An unknown permission is not found
    When "alice" sends GET "/api/platform/v1/organization/permissions/platform.fly/relationships/assignees" to tenant "acme"
    Then the response status is 404

  @operation:listPermissionAssignees:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/permissions/platform.manage_teams/relationships/assignees" to tenant "acme"
    Then the response status is 401

  @operation:listPermissionAssignees:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/permissions/platform.manage_teams/relationships/assignees" to tenant "acme"
    Then the response status is 429
