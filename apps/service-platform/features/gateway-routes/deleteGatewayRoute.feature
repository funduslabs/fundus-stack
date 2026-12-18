Feature: Delete a gateway route
  A service removes one of its routes with the ETag it last read. A route of
  another service is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    And "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    And I remember the response value "/data/id" as "route"
    And I remember the response header "ETag" as "etag"

  @operation:deleteGatewayRoute:204
  @event:platform.gateway_route.deleted
  Scenario: A service removes its route and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.gateway_route.deleted"
    And the request header "If-Match" is "{etag}"
    When "notes" sends DELETE "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.gateway_route.deleted"
    And the delivery value "/data/gatewayRouteId" is "{route}"
    When "notes" sends GET "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 404

  @operation:deleteGatewayRoute:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "notes" sends DELETE "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 412

  @operation:deleteGatewayRoute:428
  Scenario: A removal without an ETag is refused
    When "notes" sends DELETE "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 428

  @operation:deleteGatewayRoute:404
  Scenario: The route of another service is not found
    Given the product "wiki" holds a credential for "acme"
    And the request header "If-Match" is "{etag}"
    When "wiki" sends DELETE "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:deleteGatewayRoute:403
  Scenario: A user removes no route
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:deleteGatewayRoute:401
  Scenario: Without a credential nobody removes it
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 401

  @operation:deleteGatewayRoute:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "notes" sends DELETE "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 429
