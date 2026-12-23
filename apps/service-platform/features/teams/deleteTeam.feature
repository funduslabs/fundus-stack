Feature: Delete a team
  Admins with `platform.manage_teams` (owners for now) delete teams without
  subteams, with the current `ETag` in `If-Match`. Members leave the team.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" inside "platform" in "acme"
    And "alice" sends GET "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:deleteTeam:204
  @event:platform.team.deleted
  Scenario: An owner deletes a team
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.deleted"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.team.deleted"
    And the delivery value "/data/teamId" is "{backend.id}"
    When "alice" sends GET "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 404

  @operation:deleteTeam:409
  Scenario: A team with subteams cannot be deleted
    Given "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    And I remember the response header "ETag" as "platformEtag"
    And the request header "If-Match" is "{platformEtag}"
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "team_has_subteams"
    And the response matches the documented schema

  @operation:deleteTeam:412
  Scenario: A deletion with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"

  @operation:deleteTeam:428
  Scenario: A deletion without If-Match needs a precondition
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteTeam:403
  Scenario: A member without the permission is refused
    Given the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteTeam:401
  Scenario: Without a session nothing is deleted
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 401

  @operation:deleteTeam:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 429
