Feature: List invitations
  Admins with `platform.manage_users` (owners for now) list the
  organization's invitations, newest first; for other members the list is
  empty.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "carol.{scenario}@mail.test" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    And I remember the response value "/data/id" as "invitation"

  @operation:listInvitations:200
  Scenario: An owner lists the invitations
    When "alice" sends GET "/api/platform/v1/organization/invitations?include=invitedBy" to tenant "acme"
    Then the response status is 200
    And the response lists 3 resources
    And the response value "/data/0/id" is "{invitation}"
    And the response matches the documented schema

  @operation:listInvitations:200
  Scenario: Invitations are filtered by status and address
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[status]=pending" to tenant "acme"
    Then the response lists the resources "{invitation}" in this order
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[status]=accepted&sort=expiresAt" to tenant "acme"
    Then the response lists 2 resources
    And the response value "/data/1/attributes/email" is "{bob.email}"
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[email]=carol.{scenario}@mail.test&fields[invitations]=status" to tenant "acme"
    Then the response lists the resources "{invitation}" in this order
    And the response has no value "/data/0/attributes/email"

  @operation:listInvitations:200
  Scenario: An expired invitation shows as expired
    Given 16 seconds pass
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[status]=expired" to tenant "acme"
    Then the response lists the resource "{invitation}"
    And the response value "/data/0/attributes/status" is "expired"

  @operation:listInvitations:403
  Scenario: A member is refused
    When "bob" sends GET "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:listInvitations:400
  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/organization/invitations?sort=email" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:listInvitations:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 401

  @operation:listInvitations:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 429
