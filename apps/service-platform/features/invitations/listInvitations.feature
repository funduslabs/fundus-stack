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

  Scenario: An owner lists the invitations
    When "alice" sends GET "/api/platform/v1/organization/invitations?include=invitedBy" to tenant "acme"
    Then the response status is 200
    And the response lists 3 resources
    And the response value "/data/0/id" is "{invitation}"
    And the response matches the documented schema

  Scenario: Invitations are filtered by status and address
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[status]=pending" to tenant "acme"
    Then the response lists the resources "{invitation}" in this order
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[status]=accepted&sort=expiresAt" to tenant "acme"
    Then the response lists 2 resources
    And the response value "/data/1/attributes/email" is "{bob.email}"
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[email]=carol.{scenario}@mail.test&fields[invitations]=status" to tenant "acme"
    Then the response lists the resources "{invitation}" in this order
    And the response has no value "/data/0/attributes/email"

  Scenario: An expired invitation shows as expired
    Given 16 seconds pass
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[status]=expired" to tenant "acme"
    Then the response lists the resource "{invitation}"
    And the response value "/data/0/attributes/status" is "expired"

  Scenario: A member is refused
    When "bob" sends GET "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/organization/invitations?sort=email" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 429
