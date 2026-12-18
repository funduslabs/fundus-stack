Feature: List the permissions given to a user
  Admins with `platform.view_access` see the permissions given to a user
  directly, not those it holds through roles or teams.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.manage_teams" to "bob" in "acme"

  @operation:listUserPermissions:200
  Scenario: An owner lists the permissions of a user
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "platform.manage_teams"
    And the response matches the documented schema

  @operation:listUserPermissions:200
  Scenario: Permissions are paged
    Given "alice" gave the permission "platform.view_access" to "bob" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions?page[size]=1" to tenant "acme"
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

  @operation:listUserPermissions:403
  Scenario: A member without platform.view_access gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:listUserPermissions:404
  Scenario: An unknown user is not found
    When "alice" sends GET "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f776e0000/relationships/permissions" to tenant "acme"
    Then the response status is 404

  @operation:listUserPermissions:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:listUserPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
