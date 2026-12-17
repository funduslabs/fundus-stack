Feature: A permission change applies to the next request, however busy the outbox dispatcher is
  A request that changes permissions writes its SpiceDB relationships
  itself before it answers: it reserves them in its transaction, so no
  dispatcher batch holds them meanwhile. Each scenario starts with another
  replica that claims every outbox message the moment it is committed and
  stays busy, so a change that waited for the dispatcher would not apply to
  the next request.

  Background:
    Given another replica claims every outbox message the moment it is committed and stays busy
    And an organization "acme" with the owner "alice"

  Scenario: An invited user may act on its first request
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 200

  Scenario: A role given through a team lets its members act at once, until they leave it
    Given the organization "acme" has the member "bob"
    And "alice" created the role "TeamAdmins" with the permissions "platform.manage_teams" in "acme"
    And "alice" created the team "platform" in "acme"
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
    And the response status is 204
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's second team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403

  Scenario: Changing a role and taking it away apply at once
    Given the organization "acme" has the member "bob"
    And "alice" created the role "TeamAdmins" with the permissions "platform.manage_teams" in "acme"
    And "alice" gave the role "TeamAdmins" to "bob" in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{TeamAdmins.id}", "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.manage_users" } ] } } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/roles/{TeamAdmins.id}" to tenant "acme"
    And the response status is 200
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "erin.{scenario}@mail.test" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    Given the request body is:
      """
      { "data": [ { "type": "roles", "id": "{TeamAdmins.id}" } ] }
      """
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/roles" to tenant "acme"
    And the response status is 204
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "frank.{scenario}@mail.test" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 403

  Scenario: Deleting a team takes away what it gave at once
    Given the organization "acme" has the member "bob"
    And "alice" created the role "TeamAdmins" with the permissions "platform.manage_teams" in "acme"
    And "alice" created the team "ops" in "acme"
    And "alice" added "bob" to the team "ops" in "acme"
    And "alice" gave the role "TeamAdmins" to the team "ops" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's team" } } }
      """
    And "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    And the response status is 201
    And the request header "If-Match" is "*"
    And "alice" sends DELETE "/api/platform/v1/organization/teams/{ops.id}" to tenant "acme"
    And the response status is 204
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Bob's second team" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403
