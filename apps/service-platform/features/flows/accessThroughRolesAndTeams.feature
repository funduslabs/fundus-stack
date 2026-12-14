Feature: Access follows roles, permissions and teams
  What a user may do on every endpoint is the union of what it was given
  directly, through its roles (`member` included) and through its teams,
  evaluated by SpiceDB with full consistency, so a change applies to the
  next request (ADR G-0012 §6.6). There are no denials.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" inside "platform" in "acme"
    And "alice" created the role "TeamAdmins" with the permissions "platform.manage_teams" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """

  Scenario: A role given through a team lets its members manage teams until they leave it
    Given "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    And the response status is 404
    And "alice" added "bob" to the team "platform" in "acme"
    And "alice" gave the role "TeamAdmins" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201
    Given the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" } ] }
      """
    And "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's second team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 404

  Scenario: A role given with subteams reaches the members of a subteam
    Given "alice" added "bob" to the team "backend" in "acme"
    And "alice" gave the role "TeamAdmins" to the team "platform" in "acme"
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 404
    Given "alice" gave the role "TeamAdmins" to the team "platform" with its subteams in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201

  Scenario: Changing a role changes what its assignees may do at once
    Given "alice" gave the role "TeamAdmins" to "bob" in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{TeamAdmins.id}", "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.manage_users" } ] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{TeamAdmins.id}" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 404
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "erin.{scenario}@mail.test" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201

  Scenario: The member role decides what every user may see
    Given I remember the member role of "acme" as "memberRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    And the response status is 200
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 404
    When "bob" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200

  Scenario: Deleting a team takes away what it gave
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.unassigned"
    And "alice" created the team "ops" in "acme"
    And "alice" added "bob" to the team "ops" in "acme"
    And "alice" gave the role "TeamAdmins" to the team "ops" in "acme"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{ops.id}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.role.unassigned" whose "/data/subjectId" is "{ops.id}"
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 404

  Scenario: Effective permissions show every way a permission is held
    Given "alice" added "bob" to the team "backend" in "acme"
    And "alice" gave the role "TeamAdmins" to the team "platform" with its subteams in "acme"
    And "alice" gave the permission "platform.view_access" to "bob" in "acme"
    When "bob" sends GET "/api/platform/v1/auth/me?include=effectivePermissions" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/effectivePermissions/data" is "[{\"type\":\"permissions\",\"id\":\"platform.view_directory\"},{\"type\":\"permissions\",\"id\":\"platform.manage_teams\"},{\"type\":\"permissions\",\"id\":\"platform.view_access\"},{\"type\":\"permissions\",\"id\":\"platform.create_personal_access_token\"}]"
