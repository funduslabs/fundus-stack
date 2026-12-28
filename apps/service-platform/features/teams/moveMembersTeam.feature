Feature: Move members of a team to another team
  Admins with `platform.manage_teams` move direct members of a team to
  another in one step, all or none, so nobody is without a team in between.
  The members get what the new team confers, so the caller must hold all
  of it (no escalation).

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "web" in "acme"
    And "alice" added "bob" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "relationships": { "target": { "data": { "type": "teams", "id": "{web.id}" } }, "members": { "data": [ { "type": "users", "id": "{bob.id}" } ] } } } }
      """

  @smoke @operation:moveMembersTeam:200
  Scenario: An owner moves a member to another team
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.member_added"
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{platform.id}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.team.member_added" whose "/data/teamId" is "{web.id}"
    And the delivery value "/data/memberId" is "{bob.id}"
    And the organization "acme" lists the relationship "team:{web.id}#member@user:{bob.id}"
    And the organization "acme" lists no relationship "team:{platform.id}#member@user:{bob.id}"

  @operation:moveMembersTeam:200
  Scenario: The team a member leaves emits an event
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.member_removed"
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.team.member_removed"
    And the delivery value "/data/teamId" is "{platform.id}"
    And the delivery value "/data/memberId" is "{bob.id}"

  @operation:moveMembersTeam:200
  Scenario: A member of both teams only leaves the first
    Given "alice" added "bob" to the team "web" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "relationships": { "target": { "data": { "type": "teams", "id": "{web.id}" } }, "members": { "data": [ { "type": "users", "id": "{bob.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 200
    When "alice" sends GET "/api/platform/v1/organization/teams/{web.id}/relationships/members" to tenant "acme"
    Then the response lists 1 resource
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response lists 0 resources

  @operation:moveMembersTeam:422
  Scenario: Nobody moves when one of them is no direct member
    Given the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "relationships": { "target": { "data": { "type": "teams", "id": "{web.id}" } }, "members": { "data": [ { "type": "users", "id": "{bob.id}" }, { "type": "users", "id": "{alice.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/relationships/members/data/1"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response lists the resource "{bob.id}"
    When "alice" sends GET "/api/platform/v1/organization/teams/{web.id}/relationships/members" to tenant "acme"
    Then the response lists 0 resources

  @operation:moveMembersTeam:422
  Scenario: The new team must exist and be another one
    Given the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "relationships": { "target": { "data": { "type": "teams", "id": "{platform.id}" } }, "members": { "data": [ { "type": "users", "id": "{bob.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/target/data"
    Given the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "relationships": { "target": { "data": { "type": "teams", "id": "01900000-0003-7756-8e6b-6e6f776e0000" } }, "members": { "data": [ { "type": "users", "id": "{bob.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/target/data"

  @operation:moveMembersTeam:403
  Scenario: Nobody moves members to a team that confers more than they hold
    Given the organization "acme" has the admin "carol"
    And "alice" gave the role "owner" to the team "web" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "relationships": { "target": { "data": { "type": "teams", "id": "{web.id}" } }, "members": { "data": [ { "type": "users", "id": "{bob.id}" } ] } } } }
      """
    When "carol" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema
    And the organization "acme" lists the relationship "team:{platform.id}#member@user:{bob.id}"
    And the organization "acme" lists no relationship "team:{web.id}#member@user:{bob.id}"

  @operation:moveMembersTeam:403
  Scenario: A member without the permission is refused
    When "bob" sends POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:moveMembersTeam:404
  Scenario: The members of an unknown team are not found
    Given the request body is:
      """
      { "data": { "type": "teams", "id": "01900000-0003-7756-8e6b-6e6f776e0000", "relationships": { "target": { "data": { "type": "teams", "id": "{web.id}" } }, "members": { "data": [ { "type": "users", "id": "{bob.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/01900000-0003-7756-8e6b-6e6f776e0000/move-members" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:moveMembersTeam:401
  Scenario: Without a session nobody moves
    When I send POST "/api/platform/v1/organization/teams/{platform.id}/move-members" to tenant "acme"
    Then the response status is 401
