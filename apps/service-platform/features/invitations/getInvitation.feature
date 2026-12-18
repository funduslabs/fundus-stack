Feature: Get an invitation
  Admins with `platform.manage_users` (owners for now) read invitations.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And I remember the response value "/data/id" as "invitation"

  @operation:getInvitation:200
  Scenario: An owner reads an invitation
    When "alice" sends GET "/api/platform/v1/organization/invitations/{invitation}?include=invitedBy,user" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/email" is "carol.{scenario}@mail.test"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getInvitation:403
  Scenario: A member without the permission gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getInvitation:404
  Scenario: An unknown invitation is not found
    When "alice" sends GET "/api/platform/v1/organization/invitations/01900000-0010-7756-8e6b-6e6f{scenario}" to tenant "acme"
    Then the response status is 404

  @operation:getInvitation:401
  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 401

  @operation:getInvitation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/invitations/{invitation}" to tenant "acme"
    Then the response status is 429
