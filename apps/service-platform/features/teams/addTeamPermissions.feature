Feature: Give permissions to a team
  Admins with `platform.manage_access` give permissions to teams; the
  team's members hold them at once, and with `meta.shouldIncludeSubteams` the
  members of every subteam too.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"

  @smoke @operation:addTeamPermissions:204
  Scenario: The members of a team can do what its permission allows
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.permission.assigned"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.manage_teams", "meta": { "shouldIncludeSubteams": true } } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.permission.assigned" whose "/data/subjectId" is "{platform.id}"
    And the organization "acme" lists the relationship "tenant:{acme.id}#assigned_platform_manage_teams@team:{platform.id}#all_members"
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201

  @operation:addTeamPermissions:204
  Scenario: A product's use given to a team without subteams lets its members use the product
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists the relationship "tenant:{acme.id}#assigned_notes_use@team:{platform.id}#member"
    When "bob" sends GET "/api/platform/v1/organization/products?filter[isUsable]=true" to tenant "acme"
    Then the response lists the resource "notes"

  @operation:addTeamPermissions:403
  Scenario: A permission the caller does not hold cannot be given
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema
    And the organization "acme" lists no relationship "tenant:{acme.id}#assigned_notes_use@team:{platform.id}#member"

  @operation:addTeamPermissions:422
  Scenario: Only permissions of the catalogue can be given
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.fly" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/0"
    And the response matches the documented schema

  @operation:addTeamPermissions:204 @operation:addTeamPermissions:409
  Scenario: A product permission needs the product to be enabled
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 409
    And the response is the error "product_not_enabled"
    And the response matches the documented schema
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204

  @operation:addTeamPermissions:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:addTeamPermissions:401
  Scenario: Without a session nothing is given
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When I send POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  @operation:addTeamPermissions:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
