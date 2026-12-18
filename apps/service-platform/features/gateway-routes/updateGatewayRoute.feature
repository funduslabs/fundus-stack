Feature: Change, switch on or switch off a gateway route
  A service changes the URL or the certificate authority of its route, or
  switches it on or off, with the ETag it last read. The target never
  changes. A route of another service is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    And I remember the response value "/data/id" as "route"
    And I remember the response header "ETag" as "etag"

  @operation:updateGatewayRoute:200
  @event:platform.gateway_route.updated
  Scenario: A service switches its route on and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.gateway_route.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": true, "certificateAuthority": null, "url": "https://orders-2.acme.example.com" } } }
      """
    When "notes" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "true"
    And the response value "/data/attributes/certificateAuthority" is "null"
    And the response value "/data/attributes/url" is "https://orders-2.acme.example.com"
    And the response value "/data/attributes/target" is "orders"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.gateway_route.updated"
    And the delivery value "/data/isEnabled" is "true"
    And the delivery value "/data/changed/0" is "url"

  @operation:updateGatewayRoute:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": true } } }
      """
    When "notes" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 412
    And the response matches the documented schema

  @operation:updateGatewayRoute:428
  Scenario: A change without an ETag is refused
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": true } } }
      """
    When "notes" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 428
    And the response matches the documented schema

  @operation:updateGatewayRoute:422
  Scenario: A URL the gateway must not reach is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "url": "https://169.254.169.254/" } } }
      """
    When "notes" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

  @operation:updateGatewayRoute:400
  Scenario: A document that is no route is a bad request
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": "yes" } } }
      """
    When "notes" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:updateGatewayRoute:404
  Scenario: The route of another service is not found and stays as it is
    Given the product "wiki" holds a credential for "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": true } } }
      """
    When "wiki" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema
    When "notes" sends GET "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response value "/data/attributes/isEnabled" is "false"

  @operation:updateGatewayRoute:403
  Scenario: A user switches no route on
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": true } } }
      """
    When "alice" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:updateGatewayRoute:401
  Scenario: Without a credential nobody changes it
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": true } } }
      """
    When I send PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 401

  @operation:updateGatewayRoute:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "id": "{route}", "attributes": { "isEnabled": true } } }
      """
    When "notes" sends PATCH "/api/platform/v1/gateway-routes/{route}" to tenant "acme"
    Then the response status is 429
