Feature: Organizations stay apart
  The two-tenant isolation check of ADR G-0011 §7.4.11: a user of one
  organization, on its own host and with its own session, reaches nothing
  of another organization. Resources of the other organization are `404`
  (the same as missing ones), lists leave them out, and its webhooks get
  none of the events. Add a row for every operation that takes an id.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And "gary" created the team "garyTeam" in "globex"
    And "gary" sends GET "/api/platform/v1/auth/sessions/current" to tenant "globex"
    And I remember the response value "/data/id" as "garySession"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "gina.{scenario}@mail.test" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/invitations" to tenant "globex"
    And I remember the response value "/data/id" as "garyInvitation"

  Scenario Outline: Reading a resource of another organization is not found
    When "alice" sends GET "<path>" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

    Examples:
      | path                                                                     |
      | /api/platform/v1/organization/users/{gary.id}                            |
      | /api/platform/v1/organization/teams/{garyTeam.id}                        |
      | /api/platform/v1/organization/teams/{garyTeam.id}/relationships/members  |
      | /api/platform/v1/organization/invitations/{garyInvitation}               |
      | /api/platform/v1/organization/users/{gary.id}/mfa/mfa_unknown/codes      |

  Scenario Outline: Changing a resource of another organization is not found
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      <body>
      """
    When "alice" sends PATCH "<path>" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

    Examples:
      | path                                         | body                                                                                                  |
      | /api/platform/v1/organization/users/{gary.id} | { "data": { "type": "users", "id": "{gary.id}", "attributes": { "status": "deactivated" } } }         |
      | /api/platform/v1/organization/teams/{garyTeam.id} | { "data": { "type": "teams", "id": "{garyTeam.id}", "attributes": { "name": "Taken over" } } } |
      | /api/platform/v1/organization/invitations/{garyInvitation} | { "data": { "type": "invitations", "id": "{garyInvitation}", "attributes": { "status": "revoked" } } } |

  Scenario Outline: Deleting or acting on a resource of another organization is not found
    Given the request header "If-Match" is "*"
    When "alice" sends <method> "<path>" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

    Examples:
      | method | path                                                                 |
      | DELETE | /api/platform/v1/organization/teams/{garyTeam.id}                    |
      | POST   | /api/platform/v1/organization/invitations/{garyInvitation}/resend    |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/sessions               |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/sessions/{garySession} |
      | POST   | /api/platform/v1/organization/users/{gary.id}/mfa/mfa_unknown/reset  |
      | DELETE | /api/platform/v1/organization/users/{gary.id}/mfa/mfa_unknown        |

  Scenario Outline: Changing the members of another organization's team is not found
    Given the request body is:
      """
      { "data": [ { "type": "users", "id": "{alice.id}" } ] }
      """
    When "alice" sends <method> "/api/platform/v1/organization/teams/{garyTeam.id}/relationships/members" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

    Examples:
      | method |
      | POST   |
      | DELETE |

  Scenario: The organization of the host is the only one
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response value "/data/id" is "{acme.id}"
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{globex.id}", "attributes": { "name": "Taken over" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 422
    When "gary" sends GET "/api/platform/v1/organization" to tenant "globex"
    Then the response value "/data/attributes/name" is "globex"

  Scenario: Lists leave out the other organization
    When "alice" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response lists the resource "{alice.id}"
    And the response does not list the resource "{gary.id}"
    When "alice" sends GET "/api/platform/v1/organization/users?filter[id]={gary.id}" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/invitations?filter[email]=gina.{scenario}@mail.test" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/users/{gary.id}/sessions" to tenant "acme"
    Then the response lists 0 resources
    When "alice" sends GET "/api/platform/v1/organization/users/{gary.id}/mfa" to tenant "acme"
    Then the response lists 0 resources

  Scenario: Webhooks get only their own organization's events
    Given "gary" subscribed the webhook receiver of tenant "globex" to "organization.updated"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "organizations", "id": "{acme.id}", "attributes": { "name": "Acme renamed" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives no delivery of "organization.updated"
