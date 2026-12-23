Feature: Invite someone by email
  Admins with `platform.manage_users` invite an address; the invitation
  mail carries the link. Roles named in the invitation are given and teams
  joined on acceptance; naming them needs `platform.manage_access` and the
  roles' permissions, or `platform.manage_teams`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """

  @smoke @operation:createInvitation:201
  @event:platform.user.invited
  Scenario: An owner invites someone
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.user.invited"
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "pending"
    And the response value "/data/relationships/invitedBy/data/id" is "{alice.id}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "invitation"
    And "carol" receives a mail with the subject "You are invited to acme"
    And the webhook receiver receives a delivery of "platform.user.invited" whose "/data/invitationId" is "{invitation}"
    Given "carol" accepted the invitation to "acme"
    When "alice" sends GET "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response value "/data/attributes/status" is "accepted"
    And the response value "/data/relationships/user/data/id" is "{carol.id}"

  @smoke @operation:createInvitation:201
  Scenario: The invited person joins the teams of the invitation
    Given "alice" created the team "platform" in "acme"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" }, "relationships": { "teams": { "data": [ { "type": "teams", "id": "{platform.id}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And the response value "/data/relationships/teams/data/0/id" is "{platform.id}"
    Given "carol" accepted the invitation to "acme"
    When "alice" sends GET "/api/platform/v1/organization/teams/{platform.id}/relationships/members" to tenant "acme"
    Then the response lists the resource "{carol.id}"

  @operation:createInvitation:201 @operation:createInvitation:409
  Scenario: An address with a user is refused
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "{bob.email}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 409
    And the response is the error "already_member"
    And the response matches the documented schema

  @operation:createInvitation:201 @operation:createInvitation:409
  Scenario: An address with a pending invitation is refused
    Given "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "Carol.{scenario}@mail.test" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 409
    And the response is the error "already_invited"

  @operation:createInvitation:201 @operation:createInvitation:422
  Scenario: An unknown team is refused
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" }, "relationships": { "teams": { "data": [ { "type": "teams", "id": "01900000-0003-7756-8e6b-6e6f776e0000" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/relationships/teams/data/0"
    And the response matches the documented schema

  @operation:createInvitation:201 @operation:createInvitation:422
  Scenario: An unknown role is refused
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" }, "relationships": { "roles": { "data": [ { "type": "roles", "id": "01900000-0002-7756-8e6b-6e6f776e0000" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/roles/data/0"

  @operation:createInvitation:201 @operation:createInvitation:400
  Scenario: An invalid address is refused
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "not an address" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createInvitation:201 @operation:createInvitation:403
  Scenario: A member without the permission gets forbidden
    When "bob" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createInvitation:201 @operation:createInvitation:401
  Scenario: Without a session nobody is invited
    When I send POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 401

  @operation:createInvitation:201 @operation:createInvitation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 429

  @operation:createInvitation:201
  Scenario: The roles of an invitation are given on acceptance
    Given I remember the admin role of "acme" as "adminRole"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.assigned"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" }, "relationships": { "roles": { "data": [ { "type": "roles", "id": "{adminRole}" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And the response value "/data/relationships/roles/data/0/id" is "{adminRole}"
    And the response matches the documented schema
    Given "carol" accepted the invitation to "acme"
    Then the webhook receiver receives a delivery of "platform.role.assigned" whose "/data/subjectId" is "{carol.id}"
    And the delivery value "/actor/id" is "{carol.id}"
    When "carol" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response lists 3 resources

  @operation:createInvitation:201 @operation:createInvitation:403
  Scenario: Inviting with roles needs platform.manage_access
    Given "alice" created the role "People" with the permissions "platform.manage_users" in "acme"
    And "alice" gave the role "People" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" }, "relationships": { "roles": { "data": [ { "type": "roles", "id": "{People.id}" } ] } } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:createInvitation:201 @operation:createInvitation:403
  Scenario: Inviting with a role needs every permission it confers
    Given the organization "acme" has the admin "dave"
    And I remember the owner role of "acme" as "ownerRole"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" }, "relationships": { "roles": { "data": [ { "type": "roles", "id": "{ownerRole}" } ] } } } }
      """
    When "dave" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"

  @operation:createInvitation:201 @operation:createInvitation:403
  Scenario: Inviting into teams needs platform.manage_teams
    Given "alice" created the role "People" with the permissions "platform.manage_users" in "acme"
    And "alice" gave the role "People" to "bob" in "acme"
    And "alice" created the team "platform" in "acme"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" }, "relationships": { "teams": { "data": [ { "type": "teams", "id": "{platform.id}" } ] } } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
