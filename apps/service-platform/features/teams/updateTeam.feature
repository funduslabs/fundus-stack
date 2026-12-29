Feature: Update a team
  Admins with `platform.manage_teams` (owners for now) rename teams and
  move them to another parent with the current `ETag` in `If-Match`. A
  team cannot move into itself or one of its subteams.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the team "platform" in "acme"
    And "alice" created the team "backend" inside "platform" in "acme"
    And "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:updateTeam:200
  @event:platform.team.updated
  Scenario: An owner renames a team
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "attributes": { "name": "Platform team", "managedBy": null } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Platform team"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.team.updated"
    And the delivery value "/data/changed" is "[\"name\"]"

  @operation:updateTeam:200
  Scenario: An owner moves a subteam to the top level
    Given "alice" sends GET "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    And I remember the response header "ETag" as "backendEtag"
    And the request header "If-Match" is "{backendEtag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{backend.id}", "attributes": {}, "relationships": { "parent": { "data": null } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/teams/{backend.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/parent/data" is "null"
    When "alice" sends GET "/api/platform/v1/organization/teams?filter[parent]=null" to tenant "acme"
    Then the response lists 2 resources

  @operation:updateTeam:409
  Scenario: A team cannot move into its own subteam
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "attributes": {}, "relationships": { "parent": { "data": { "type": "teams", "id": "{backend.id}" } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "team_cycle"
    And the response matches the documented schema

  @operation:updateTeam:403 @operation:updateTeam:200
  Scenario: Nobody moves a team to where it inherits more than they hold
    Given the organization "acme" has the admin "carol"
    And "alice" created the team "web" in "acme"
    And "alice" gave the role "owner" to the team "platform" with its subteams in "acme"
    And "alice" sends GET "/api/platform/v1/organization/teams/{web.id}" to tenant "acme"
    And I remember the response header "ETag" as "webEtag"
    And the request header "If-Match" is "{webEtag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{web.id}", "attributes": {}, "relationships": { "parent": { "data": { "type": "teams", "id": "{platform.id}" } } } } }
      """
    When "carol" sends PATCH "/api/platform/v1/organization/teams/{web.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema
    Given the request header "If-Match" is "{webEtag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{web.id}", "attributes": {}, "relationships": { "parent": { "data": { "type": "teams", "id": "{platform.id}" } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/teams/{web.id}" to tenant "acme"
    Then the response status is 200

  @operation:updateTeam:422
  Scenario: An unknown parent is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "attributes": {}, "relationships": { "parent": { "data": { "type": "teams", "id": "01900000-0003-7756-8e6b-6e6f776e0000" } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the response matches the documented schema

  @operation:updateTeam:412
  Scenario: A change with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "attributes": { "name": "Late" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateTeam:428
  Scenario: A change without If-Match needs a precondition
    Given the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "attributes": { "name": "Blind" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"

  @operation:updateTeam:403
  Scenario: A member without the permission is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "attributes": { "name": "Mine" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateTeam:401
  Scenario: Without a session nothing changes
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "teams", "id": "{platform.id}", "attributes": { "name": "Anonymous" } } }
      """
    When I send PATCH "/api/platform/v1/organization/teams/{platform.id}" to tenant "acme"
    Then the response status is 401
