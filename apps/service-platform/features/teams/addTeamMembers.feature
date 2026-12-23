Feature: Add users or service accounts to a team
  Admins with `platform.manage_teams` (owners for now) add users of the
  organization to a team; each new member emits `platform.team.member_added` and
  becomes `team#member` in SpiceDB. A new member gets what the team confers,
  so the caller must hold all of it (no escalation).

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" } ] }
      """

  @smoke @operation:addTeamMembers:204
  Scenario: An owner adds a user to a team
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.member_added"
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.team.member_added"
    And the delivery value "/data/memberId" is "{bob.id}"
    And the organization "acme" lists the relationship "team:{platform.id}#member@user:{bob.id}"

  @operation:addTeamMembers:204
  Scenario: Adding a member twice changes nothing
    Given "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 204
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response lists 1 resource

  @operation:addTeamMembers:422
  Scenario: Only users of the organization can be added
    Given the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" }, { "type": "users", "id": "01900000-0000-7756-8e6b-6e6f776e0000" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/1"
    And the response matches the documented schema

  @operation:addTeamMembers:422
  Scenario: A deleted user gets the same answer as an unknown one
    Given the organization "acme" has the member "carl"
    And "alice" deleted the user "carl" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" }, { "type": "users", "id": "01900000-0000-7756-8e6b-6e6f776e0000" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    And the response status is 422
    And I remember the response value "/errors/0/title" as "unknownTitle"
    And I remember the response value "/errors/0/detail" as "unknownDetail"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" }, { "type": "users", "id": "{carl.id}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/1"
    And the response value "/errors/0/title" matches "^{unknownTitle}$"
    And the response value "/errors/0/detail" matches "^{unknownDetail}$"
    And the response matches the documented schema
    And the organization "acme" lists no relationship "team:{platform.id}#member@user:{carl.id}"

  @operation:addTeamMembers:403
  Scenario: Nobody adds members to a team that confers more than they hold
    Given the organization "acme" has the admin "carol"
    And the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema
    And the organization "acme" lists no relationship "team:{platform.id}#member@user:{bob.id}"

  @operation:addTeamMembers:204 @operation:addTeamMembers:403
  Scenario: What a parent team gives with its subteams counts too
    Given the organization "acme" has the admin "carol"
    And "alice" created the team "web" inside "platform" in "acme"
    And "alice" gave the role "owner" to the team "platform" with its subteams in "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/teams/{web.id}/relationships/members" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    Given the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams/{web.id}/relationships/members" to tenant "acme"
    Then the response status is 204

  @operation:addTeamMembers:403
  Scenario: A member without the permission is refused
    When "bob" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:addTeamMembers:401
  Scenario: Without a session nothing is added
    When I send POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 401

  @operation:addTeamMembers:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 429
