Feature: List the gateway routes of a service
  A service lists the routes it registered in an organization, by target.
  The routes of other services stay out, and only a service lists any.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"
    And the product "wiki" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    And "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "billing", "url": "https://billing.acme.example.com" } } }
      """
    And "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    And I remember the response value "/data/id" as "billing"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "pages", "url": "https://pages.acme.example.com" } } }
      """
    And "wiki" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    And I remember the response value "/data/id" as "pages"

  @operation:listGatewayRoutes:200
  Scenario: A service lists its own routes by target
    When "notes" sends GET "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{billing},{orders}" in this order
    And the response does not list the resource "{pages}"
    And the response matches the documented schema

  @operation:listGatewayRoutes:200
  Scenario: Pages and sparse fieldsets
    When "notes" sends GET "/api/platform/v1/gateway-routes?page[size]=1&sort=-target&fields[gateway-routes]=target" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{orders}" in this order
    And the response value "/data/0/attributes/target" is "orders"
    And the response has no value "/data/0/attributes/url"
    And the response has the value "/links/next"

  @operation:listGatewayRoutes:400
  Scenario: A page size out of range is a bad request
    When "notes" sends GET "/api/platform/v1/gateway-routes?page[size]=0" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listGatewayRoutes:403
  Scenario: A user lists no routes
    When "alice" sends GET "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:listGatewayRoutes:401
  Scenario: Without a credential nobody lists them
    When I send GET "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 401

  @operation:listGatewayRoutes:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    When "notes" sends GET "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 429
