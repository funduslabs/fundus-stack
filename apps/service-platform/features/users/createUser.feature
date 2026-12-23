Feature: Create a user
  Admins with `platform.manage_users` create active users directly, with
  their roles and teams in the same atomic request, and the user gets a
  welcome mail (unless `meta.shouldSendWelcomeEmail` is `false`). There are no
  passwords; the user signs in with an email code. Roles need
  `platform.manage_access` and every permission they confer, teams
  `platform.manage_teams`.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:createUser:201
  Scenario: An owner creates a user with a role and a team
    Given "alice" created the team "eng" in "acme"
    And I remember the admin role of "acme" as "adminRole"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.created,platform.role.assigned,platform.team.member_added"
    And the request body is:
      """
      {
        "data": {
          "type": "users",
          "attributes": { "email": "Carol.{scenario}@mail.test", "displayName": "Carol", "locale": "de", "externalId": "ext-carol" },
          "relationships": {
            "roles": { "data": [ { "type": "roles", "id": "{adminRole}" } ] },
            "teams": { "data": [ { "type": "teams", "id": "{eng.id}" } ] }
          }
        }
      }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response body contains:
      """
      { "data": { "type": "users", "attributes": { "email": "carol.{scenario}@mail.test", "displayName": "Carol", "locale": "de", "status": "active", "externalId": "ext-carol" } } }
      """
    And I remember the response value "/data/id" as "carol.id"
    And the webhook receiver receives a delivery of "platform.user.created" whose "/data/userId" is "{carol.id}"
    And the webhook receiver receives a delivery of "platform.role.assigned" whose "/data/subjectId" is "{carol.id}"
    And the webhook receiver receives a delivery of "platform.team.member_added" whose "/data/memberId" is "{carol.id}"
    And "carol" receives a mail with the subject "Willkommen bei acme"
    And the mail contains "Anmelden: http://{acme.host}/sign-in"
    When "alice" sends GET "/api/platform/v1/organization/teams/{eng.id}/relationships/members" to tenant "acme"
    Then the response lists the resource "{carol.id}"

  @operation:createUser:201
  Scenario: A user created for provisioning gets no welcome mail
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "dave.{scenario}@mail.test", "displayName": "Dave", "status": "deactivated" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "deactivated"

  @operation:createUser:409
  Scenario: An address that already has a user is a conflict
    Given the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "{bob.email}", "displayName": "Bob again" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 409
    And the response is the error "already_member"
    And the error source pointer is "/data/attributes/email"
    And the response matches the documented schema

  @operation:createUser:201 @operation:createUser:409
  Scenario: An externalId another user has is a conflict
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "erin.{scenario}@mail.test", "displayName": "Erin", "externalId": "ext-1" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    And "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "frank.{scenario}@mail.test", "displayName": "Frank", "externalId": "ext-1" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 409
    And the response is the error "external_id_taken"
    And the error source pointer is "/data/attributes/externalId"

  @operation:createUser:422
  Scenario Outline: Unknown roles and teams are unprocessable
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "gus.{scenario}@mail.test", "displayName": "Gus" }, "relationships": { "<relationship>": { "data": [ { "type": "<relationship>", "id": "<id>" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/<relationship>/data/0"
    And the response matches the documented schema

    Examples:
      | relationship | id          |
      | roles        | 01900000-0002-7756-8e6b-6e6f776e0000 |
      | teams        | 01900000-0003-7756-8e6b-6e6f776e0000 |

  @operation:createUser:403
  Scenario: Roles need platform.manage_access
    Given the organization "acme" has the member "bob"
    And "alice" created the role "user-admins" with the permissions "platform.manage_users" in "acme"
    And "alice" gave the role "user-admins" to "bob" in "acme"
    And I remember the admin role of "acme" as "adminRole"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "hank.{scenario}@mail.test", "displayName": "Hank" }, "relationships": { "roles": { "data": [ { "type": "roles", "id": "{adminRole}" } ] } } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:createUser:403
  Scenario: A member without manage_users is refused
    Given the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "ivy.{scenario}@mail.test", "displayName": "Ivy" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createUser:400
  Scenario: A user without a name is a bad request
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "jo.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createUser:401
  Scenario: Without a session nobody is created
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "kim.{scenario}@mail.test", "displayName": "Kim" } } }
      """
    When I send POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    And the response matches the documented schema

  @operation:createUser:429
  Scenario: Requests per client are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "lee.{scenario}@mail.test", "displayName": "Lee" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
