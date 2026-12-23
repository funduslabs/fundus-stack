Feature: Create a team
  Admins with `platform.manage_teams` (owners for now) create teams and
  subteams (`relationships.parent`). Each emits `platform.team.created`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @smoke @operation:createTeam:201
  Scenario: An owner creates a team
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.team.created"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Platform", "description": "Builds the platform", "externalId": "grp-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/name" is "Platform"
    And the response value "/data/relationships/parent/data" is "null"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "team"
    And the webhook receiver receives a delivery of "platform.team.created"
    And the delivery value "/data/teamId" is "{team}"
    When "bob" sends GET "/api/platform/v1/organization/teams/{team}" to tenant "acme"
    Then the response status is 200

  @operation:createTeam:201
  Scenario: An owner creates a subteam
    Given "alice" created the team "platform" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Backend" }, "relationships": { "parent": { "data": { "type": "teams", "id": "{platform.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 201
    And the response value "/data/relationships/parent/data/id" is "{platform.id}"
    And I remember the response value "/data/id" as "backend"
    And the organization "acme" lists the relationship "team:{backend}#parent@team:{platform.id}"

  @operation:createTeam:422
  Scenario: An unknown parent is refused
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Orphans" }, "relationships": { "parent": { "data": { "type": "teams", "id": "01900000-0003-7756-8e6b-6e6f776e0000" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/relationships/parent/data"
    And the response matches the documented schema

  @operation:createTeam:201 @operation:createTeam:409
  Scenario: An externalId another team has is refused
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "One", "externalId": "grp-{scenario}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Two", "externalId": "grp-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 409
    And the response is the error "external_id_taken"
    And the response matches the documented schema

  @operation:createTeam:400
  Scenario: A team without a name is refused
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "description": "Nameless" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createTeam:403
  Scenario: A member without the permission gets forbidden
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Mine" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createTeam:401
  Scenario: Without a session nothing is created
    Given the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Anonymous" } } }
      """
    When I send POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 401

  @operation:createTeam:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Again" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 429
