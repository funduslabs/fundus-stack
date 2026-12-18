Feature: Remove members from a team
  Admins with `platform.manage_teams` (owners for now) remove members;
  each removed member emits `platform.team.member_removed`. Others are ignored.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    And the request body is:
      """
      { "data": [ { "type": "users", "id": "{bob.id}" }, { "type": "groups", "id": "grp_1" } ] }
      """

  @operation:deleteTeamMembers:204
  @event:platform.team.member_removed
  Scenario: An owner removes a member
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.member_removed"
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.team.member_removed"
    And the delivery value "/data/memberId" is "{bob.id}"
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response lists 0 resources

  @operation:deleteTeamMembers:403
  Scenario: A member without the permission is refused
    When "bob" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteTeamMembers:401
  Scenario: Without a session nothing is removed
    When I send DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 401

  @operation:deleteTeamMembers:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response status is 429
