Feature: Give roles to a user
  Admins with `platform.manage_access` give roles to users, additively.
  Nobody gives a role that confers a permission they do not hold, and only
  owners give `owner`. The user holds the role's permissions at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And I remember the admin role of "acme" as "adminRole"
    And I remember the owner role of "acme" as "ownerRole"

  @smoke @operation:addUserRoles:204
  @event:platform.role.assigned
  Scenario: An owner gives a user the admin role
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.assigned"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.role.assigned" whose "/data/subjectId" is "{bob.id}"
    And the delivery value "/data/roleId" is "{adminRole}"
    And the organization "acme" lists the relationship "role:{adminRole}#assignee@user:{bob.id}"
    When "bob" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response lists 3 resources

  @operation:addUserRoles:204
  Scenario: An owner makes another user an owner
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists the relationship "tenant:{acme.id}#owner@user:{bob.id}"

  @operation:addUserRoles:204 @operation:addUserRoles:403
  Scenario: Only owners give the owner role
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:addUserRoles:204 @operation:addUserRoles:409
  Scenario: The member role is held by every active user
    Given I remember the member role of "acme" as "memberRole"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{memberRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 409
    And the response is the error "built_in_role"
    And the response matches the documented schema

  @operation:addUserRoles:204 @operation:addUserRoles:422
  Scenario: An unknown role is refused
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" }, { "type": "roles", "id": "01900000-0002-7756-8e6b-6e6f776e0000" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/1"
    And the response matches the documented schema

  @operation:addUserRoles:204 @operation:addUserRoles:422
  Scenario: Subteams are for teams only
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}", "meta": { "shouldIncludeSubteams": true } } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/0/meta/shouldIncludeSubteams"

  @operation:addUserRoles:204 @operation:addUserRoles:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:addUserRoles:204 @operation:addUserRoles:404
  Scenario: An unknown user is not found
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/01900000-0000-7756-8e6b-6e6f776e0000/relationships/roles" to tenant "acme"
    Then the response status is 404

  @operation:addUserRoles:204 @operation:addUserRoles:404
  Scenario: A deleted user is not found
    Given "alice" deleted the user "bob" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema
    And the organization "acme" lists no relationship "role:{adminRole}#assignee@user:{bob.id}"

  @operation:addUserRoles:204 @operation:addUserRoles:401
  Scenario: Without a session nothing is given
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When I send POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  @operation:addUserRoles:204 @operation:addUserRoles:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
