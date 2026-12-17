Feature: The gateway routes of one organization do not exist in another
  A service works for many organizations, each with a credential of its
  own. With the credential of one organization it finds none of the routes
  it registered in another.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the product "notes" holds a credential for "globex"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.globex.example.com" } } }
      """
    And "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "globex"
    And I remember the response value "/data/id" as "globexRoute"
    And the product "notes" holds a credential for "acme"

  Scenario: Reading the route of another organization is not found
    When "notes" sends GET "/api/platform/v1/gateway-routes/{globexRoute}" to tenant "acme"
    Then the resource of the other organization is not found
    When "notes" sends GET "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response lists nothing of the other organization

  Scenario: Changing the route of another organization is not found
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{globexRoute}", "attributes": { "isEnabled": true } } }
      """
    When "notes" sends PATCH "/api/platform/v1/gateway-routes/{globexRoute}" to tenant "acme"
    Then the resource of the other organization is not found

  Scenario: Deleting the route of another organization is not found
    Given the request header "If-Match" is "*"
    When "notes" sends DELETE "/api/platform/v1/gateway-routes/{globexRoute}" to tenant "acme"
    Then the resource of the other organization is not found
