Feature: List users
  Members see the users of their organization (`platform.view_directory`,
  held by every member). The list is the users SpiceDB lets the caller
  view, filtered, sorted and paged with cursors.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @smoke @operation:listUsers:200
  Scenario: A member lists the users of the organization
    When "bob" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources
    And the response lists the resource "{alice.id}"
    And the response lists the resource "{bob.id}"
    And the response matches the documented schema

  @operation:listUsers:200
  Scenario: Users are filtered by email
    When "alice" sends GET "/api/platform/v1/organization/users?filter[email]={bob.email}" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{bob.id}" in this order

  @operation:listUsers:200
  Scenario: Users are filtered by status and search text
    When "alice" sends GET "/api/platform/v1/organization/users?filter[status]=active&filter[search]=bo" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{bob.id}" in this order
    When "alice" sends GET "/api/platform/v1/organization/users?filter[status]=deactivated" to tenant "acme"
    Then the response lists 0 resources

  @operation:listUsers:200
  Scenario: Users are sorted
    When "alice" sends GET "/api/platform/v1/organization/users?sort=-email" to tenant "acme"
    Then the response lists the resources "{bob.id}, {alice.id}" in this order
    When "alice" sends GET "/api/platform/v1/organization/users?sort=lastSignInAt,displayName" to tenant "acme"
    Then the response status is 200
    And the response lists 2 resources

  @operation:listUsers:200
  Scenario: Users are paged with cursors
    When "alice" sends GET "/api/platform/v1/organization/users?sort=email&page[size]=1" to tenant "acme"
    Then the response lists the resources "{alice.id}" in this order
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{bob.id}" in this order
    And I remember the response value "/links/prev" as "prev"
    When "alice" sends GET "{prev}" to tenant "acme"
    Then the response lists the resources "{alice.id}" in this order

  @operation:listUsers:200
  Scenario: The users of all pages are counted when the request asks for it
    When "alice" sends GET "/api/platform/v1/organization/users?page[size]=1&page[total]=true" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resources
    And the response value "/meta/page/total" is "2"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/organization/users?filter[status]=deactivated&page[total]=true" to tenant "acme"
    Then the response value "/meta/page/total" is "0"

  @operation:listUsers:400
  Scenario: A sort field the operation does not declare is rejected
    When "alice" sends GET "/api/platform/v1/organization/users?sort=status" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source parameter is "sort"
    And the response matches the documented schema

  @operation:listUsers:400
  Scenario: A cursor the service did not make is rejected
    When "alice" sends GET "/api/platform/v1/organization/users?page[after]=not-a-cursor" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "page[after]"

  @operation:listUsers:200
  Scenario: Users are filtered by the roles given to them directly
    Given the organization "acme" has the admin "carol"
    And I remember the admin role of "acme" as "adminRole"
    When "alice" sends GET "/api/platform/v1/organization/users?filter[role]={adminRole}" to tenant "acme"
    Then the response status is 200
    And the response lists 1 resource
    And the response lists the resource "{carol.id}"

  @operation:listUsers:200
  Scenario: Users come with their roles, permissions and teams when included
    Given the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    And "alice" added "carol" to the team "platform" in "acme"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "carol" in "acme"
    And I remember the admin role of "acme" as "adminRole"
    When "alice" sends GET "/api/platform/v1/organization/users?filter[id]={carol.id}&include=roles,permissions,teams" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/relationships/roles/data/0/id" is "{adminRole}"
    And the response value "/data/0/relationships/permissions/data/0/id" is "notes.use"
    And the response value "/data/0/relationships/teams/data/0/id" is "{platform.id}"
    And the response matches the documented schema

  @operation:listUsers:400
  Scenario: Only declared relationships can be included
    When "alice" sends GET "/api/platform/v1/organization/users?include=effectivePermissions" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "include"

  @operation:listUsers:401
  Scenario: Without a session no users are listed
    When I send GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema
