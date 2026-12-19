Feature: Take roles from a user
  Admins with `platform.manage_access` take roles away; what the user holds
  another way stays. Nobody takes a role that confers a permission they do
  not hold, and the organization keeps at least one active owner.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And I remember the admin role of "acme" as "adminRole"
    And I remember the owner role of "acme" as "ownerRole"

  @operation:deleteUserRoles:204
  Scenario: An owner takes the admin role from a user
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.unassigned"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.role.unassigned" whose "/data/subjectId" is "{carol.id}"
    When "carol" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403

  @operation:deleteUserRoles:204
  Scenario: Roles the user does not hold are ignored
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" }, { "type": "roles", "id": "01900000-0002-7756-8e6b-6e6f776e0000" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 204

  @operation:deleteUserRoles:204
  Scenario: An owner steps down when another owner remains
    Given the organization "acme" has the owner "dave"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    When "alice" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403

  @operation:deleteUserRoles:409
  Scenario: The last owner cannot be removed
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/relationships/roles" to tenant "acme"
    Then the response status is 409
    And the response is the error "last_owner"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response lists 3 resources

  @operation:deleteUserRoles:409
  Scenario: A refused removal leaves no row and no event behind
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.unassigned"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/relationships/roles" to tenant "acme"
    Then the response status is 409
    And the response is the error "last_owner"
    And the webhook receiver receives no delivery of "platform.role.unassigned"
    When "alice" sends GET "/api/platform/v1/organization/users/{alice.id}/relationships/roles" to tenant "acme"
    Then the response status is 200
    And the response lists the resource "{ownerRole}"

  @operation:deleteUserRoles:403
  Scenario: Only owners take the owner role
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "carol" sends DELETE "/api/platform/v1/organization/users/{alice.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:deleteUserRoles:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "bob" sends DELETE "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:deleteUserRoles:401
  Scenario: Without a session nothing is taken
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When I send DELETE "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  @operation:deleteUserRoles:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{carol.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
