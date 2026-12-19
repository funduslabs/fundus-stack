Feature: Give roles to a team
  Admins with `platform.manage_access` give roles to teams; the team's
  members hold them, and with `meta.shouldIncludeSubteams` so do the members of
  every subteam, at any depth. Giving a role again updates its `meta`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the member "dave"
    And the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" inside "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    And "alice" added "dave" to the team "backend" in "acme"
    And I remember the admin role of "acme" as "adminRole"
    And I remember the owner role of "acme" as "ownerRole"

  @operation:addTeamRoles:204
  Scenario: The members of a team hold its role
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.assigned"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.role.assigned" whose "/data/subjectId" is "{platform.id}"
    And the delivery value "/data/shouldIncludeSubteams" is "false"
    And the organization "acme" lists the relationship "role:{adminRole}#assignee@team:{platform.id}#member"
    When "bob" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response lists 3 resources
    When "dave" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403

  @operation:addTeamRoles:204
  Scenario: With its subteams a role reaches their members too
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}", "meta": { "shouldIncludeSubteams": true } } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists the relationship "role:{adminRole}#assignee@team:{platform.id}#all_members"
    When "dave" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response lists 3 resources

  @operation:addTeamRoles:204
  Scenario: Giving a role again changes its meta
    Given "alice" gave the role "admin" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}", "meta": { "shouldIncludeSubteams": true } } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response value "/data/0/meta/shouldIncludeSubteams" is "true"
    When "dave" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response lists 3 resources

  @operation:addTeamRoles:403
  Scenario: Only owners give the owner role
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:addTeamRoles:409
  Scenario: The member role is held by every active user
    Given I remember the member role of "acme" as "memberRole"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{memberRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 409
    And the response is the error "built_in_role"
    And the response matches the documented schema

  @operation:addTeamRoles:422
  Scenario: An unknown role is refused
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "01900000-0002-7756-8e6b-6e6f776e0000" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/0"
    And the response matches the documented schema

  @operation:addTeamRoles:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:addTeamRoles:404
  Scenario: An unknown team is not found
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/01900000-0003-7756-8e6b-6e6f776e0000/relationships/roles" to tenant "acme"
    Then the response status is 404

  @operation:addTeamRoles:401
  Scenario: Without a session nothing is given
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When I send POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  @operation:addTeamRoles:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
