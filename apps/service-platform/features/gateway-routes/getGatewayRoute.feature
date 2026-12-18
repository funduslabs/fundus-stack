Feature: Get a gateway route
  A service reads one of its routes with the ETag that changing or removing
  it needs. A route of another service or of another organization is not
  found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    And "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    And I remember the response value "/data/id" as "route"

  @operation:getGatewayRoute:200
  Scenario: A service reads its route
    When "notes" sends GET "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{route}"
    And the response value "/data/attributes/target" is "orders"
    And the response has the header "ETag"
    And the response matches the documented schema
    When "notes" sends GET "/api/platform/v1/gateway-routes/{route}?fields[gateway-routes]=target" to tenant "acme"
    Then the response has no value "/data/attributes/url"

  @operation:getGatewayRoute:404
  Scenario: The route of another service is not found
    Given the product "wiki" holds a credential for "acme"
    When "wiki" sends GET "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getGatewayRoute:403
  Scenario: A user reads no route
    When "alice" sends GET "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:getGatewayRoute:401
  Scenario: Without a credential nobody reads it
    When I send GET "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 401

  @operation:getGatewayRoute:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    When "notes" sends GET "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 429
