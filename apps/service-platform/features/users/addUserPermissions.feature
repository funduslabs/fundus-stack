Feature: Give permissions to a user
  Admins with `platform.manage_access` give permissions to users directly,
  additively, and only permissions they hold themselves. The user can do
  what the permission allows at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"

  @operation:addUserPermissions:204
  Scenario: A user given platform.manage_teams creates teams
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.permission.assigned"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.manage_teams" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.permission.assigned" whose "/data/subjectId" is "{bob.id}"
    And the delivery value "/data/permissionId" is "platform.manage_teams"
    And the organization "acme" lists the relationship "tenant:{acme.id}#assigned_platform_manage_teams@user:{bob.id}"
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201

  @operation:addUserPermissions:403
  Scenario: A permission the caller does not hold cannot be given
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:addUserPermissions:422
  Scenario: Only permissions of the catalogue can be given
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.fly" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/0"
    And the response matches the documented schema

  @operation:addUserPermissions:404
  Scenario: A deleted user is not found
    Given "alice" deleted the user "bob" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.manage_teams" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  @operation:addUserPermissions:204 @operation:addUserPermissions:409
  Scenario: A product permission needs the product to be enabled
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 409
    And the response is the error "product_not_enabled"
    And the response matches the documented schema
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204

  @operation:addUserPermissions:204
  Scenario: More changes at once than the pool has connections do not hold up the platform
    The pool has 10 connections. A change that took a second one, to see whether the product is enabled, would
    wait for good, with every other organization, once ten do so at the same time.
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends 40 times at once POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme", while "gina" of "globex" is served
    Then each of these requests is answered 204

  @operation:addUserPermissions:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "bob" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:addUserPermissions:401
  Scenario: Without a session nothing is given
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When I send POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:addUserPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
