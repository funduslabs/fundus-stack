Feature: Take roles from a team
  Admins with `platform.manage_access` take roles from teams; members keep
  what they hold another way. An organization keeps an active owner, also
  when its owners are a team.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And "alice" created the team "platform" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    And "alice" gave the role "admin" to the team "platform" in "acme"
    And I remember the admin role of "acme" as "adminRole"
    And I remember the owner role of "acme" as "ownerRole"

  @operation:deleteTeamRoles:204
  Scenario: The members of a team lose its role
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.unassigned"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.role.unassigned" whose "/data/subjectId" is "{platform.id}"
    When "bob" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403

  @operation:deleteTeamRoles:409
  Scenario: A team of owners keeps the organization owned
    Given "alice" added "alice" to the team "platform" in "acme"
    And "alice" gave the role "owner" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/users/{alice.id}/relationships/roles" to tenant "acme"
    Then the response status is 204
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 409
    And the response is the error "last_owner"
    And the response matches the documented schema

  @operation:deleteTeamRoles:403
  Scenario: Only owners take the owner role
    Given "alice" gave the role "owner" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When "carol" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:deleteTeamRoles:404
  Scenario: A member without platform.manage_access gets not found
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "bob" sends DELETE "/api/platform/v1/organization/teams/01900000-0003-7756-8e6b-6e6f776e0000/relationships/roles" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  @operation:deleteTeamRoles:401
  Scenario: Without a session nothing is taken
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When I send DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 401

  @operation:deleteTeamRoles:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{adminRole}" } ] }
      """
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/roles" to tenant "acme"
    Then the response status is 429
