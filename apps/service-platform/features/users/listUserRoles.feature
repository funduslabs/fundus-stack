Feature: List the roles of a user
  Admins with `platform.view_access` see the roles given to a user
  directly; `member`, which every active user holds, is not listed.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And I remember the admin role of "acme" as "adminRole"

  @operation:listUserRoles:200
  Scenario: An owner lists the roles of an admin
    When "alice" sends GET "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response value "/data/0/id" is "{adminRole}"
    And the response has the value "/data/0/meta/assignedAt"
    And the response matches the documented schema

  @operation:listUserRoles:200
  Scenario: A member has no direct roles
    When "carol" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  @operation:listUserRoles:200
  Scenario: Roles are paged
    Given "alice" created the role "Auditors" with the permissions "platform.view_access" in "acme"
    And "alice" gave the role "Auditors" to "carol" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/users/{carol.id}/relationships/roles?page[size]=1" to tenant "acme"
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

  @operation:listUserRoles:403
  Scenario: A member without platform.view_access gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:listUserRoles:404
  Scenario: An unknown user is not found
    When "alice" sends GET "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f776e0000/relationships/roles" to tenant "acme"
    Then the response status is 404

  @operation:listUserRoles:404
  Scenario: A deleted user is not found
    Given "alice" deleted the user "carol" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 404

  @operation:listUserRoles:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  @operation:listUserRoles:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
