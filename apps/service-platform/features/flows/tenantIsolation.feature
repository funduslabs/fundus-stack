Feature: Organizations stay apart
  The two-tenant isolation check of ADR G-0011 §7.4.11: a user of one
  organization, on its own host and with its own session, reaches nothing
  of another organization. Resources of the other organization are `404`
  (the same as missing ones), lists leave them out, and its webhooks get
  none of the events. Add a row for every operation that takes an id.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"

  Scenario Outline: Reading a resource of another organization is not found
    When "alice" sends GET "<path>" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

    Examples:
      | path                                         |
      | /api/platform/v1/organization/users/{gary.id} |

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
