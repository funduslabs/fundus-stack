Feature: List who holds a role
  Admins with `platform.view_access` see who was given a role directly:
  users, and teams with `meta.shouldIncludeSubteams`. The built-in `member` lists
  nobody, since every active user holds it.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    And "alice" gave the role "admin" to the team "platform" with its subteams in "acme"
    And I remember the admin role of "acme" as "adminRole"

  @operation:listRoleAssignees:200
  Scenario: An owner lists the assignees of the admin role
    When "alice" sends GET "/api/platform/v1/organization/roles/{adminRole}/relationships/assignees" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response value "/data/0/type" is "teams"
    And the response value "/data/0/meta/shouldIncludeSubteams" is "true"
    And the response value "/data/1/id" is "{carol.id}"
    And the response has no value "/data/1/meta/shouldIncludeSubteams"
    And the response matches the documented schema

  @operation:listRoleAssignees:200
  Scenario: Assignees are paged
    When "alice" sends GET "/api/platform/v1/organization/roles/{adminRole}/relationships/assignees?page[size]=1" to tenant "acme"
    Then the response lists 1 resource
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists the resource "{carol.id}"
    And I remember the response value "/links/prev" as "prev"
    When "alice" sends GET "{prev}" to tenant "acme"
    Then the response lists 1 resource
    And the response value "/data/0/type" is "teams"

  @operation:listRoleAssignees:200
  Scenario: The member role lists nobody
    Given I remember the member role of "acme" as "memberRole"
    When "alice" sends GET "/api/platform/v1/organization/roles/{memberRole}/relationships/assignees" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  @operation:listRoleAssignees:403
  Scenario: A member without platform.view_access gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/roles/{adminRole}/relationships/assignees" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:listRoleAssignees:404
  Scenario: An unknown role is not found
    When "alice" sends GET "/api/platform/v1/organization/roles/01900000-0002-7756-8e6b-6e6f776e0000/relationships/assignees" to tenant "acme"
    Then the response status is 404

  @operation:listRoleAssignees:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/roles/{adminRole}/relationships/assignees" to tenant "acme"
    Then the response status is 401

  @operation:listRoleAssignees:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/roles/{adminRole}/relationships/assignees" to tenant "acme"
    Then the response status is 429
