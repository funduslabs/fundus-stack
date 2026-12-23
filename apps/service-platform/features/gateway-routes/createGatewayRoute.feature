Feature: Register a gateway route
  A service of the installation opens a target outside the installation to
  the signed-in callers of an organization at
  `/api/<slug>/v1/proxy/<target>/…`. It registers the route with its own
  credential, and `<slug>` is always the service of that credential: no
  service registers a route below the slug of another, and no user or
  service account of the organization registers one at all. The route is off
  until it is switched on, the target is unique per service, and the URL is
  checked as the URL of a customer service.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"

  @smoke @operation:createGatewayRoute:201
  @event:platform.gateway_route.created
  Scenario: A service registers a route below its own slug and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.gateway_route.*"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com/base", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 201
    And the response value "/data/type" is "gateway-routes"
    And the response value "/data/attributes/service" is "notes"
    And the response value "/data/attributes/target" is "orders"
    And the response value "/data/attributes/url" is "https://orders.acme.example.com/base"
    And the response value "/data/attributes/isEnabled" is "false"
    And the response has the value "/data/attributes/certificateAuthority"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "route"
    And the webhook receiver receives a delivery of "platform.gateway_route.created"
    And the delivery value "/data/gatewayRouteId" is "{route}"
    And the delivery value "/data/service" is "notes"
    And the delivery value "/data/target" is "orders"

  @operation:createGatewayRoute:201
  Scenario: The slug in the body does not count
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "service": "wiki", "target": "orders", "url": "https://orders.acme.example.com", "isEnabled": true } } }
      """
    When "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/service" is "notes"
    And the response value "/data/attributes/isEnabled" is "true"
    And the response value "/data/attributes/certificateAuthority" is "null"

  @operation:createGatewayRoute:201 @operation:createGatewayRoute:409
  Scenario: A target the service has a route to is a conflict, but another service may use it
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    And "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://other.acme.example.com" } } }
      """
    When "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/target"
    And the response matches the documented schema
    Given the product "wiki" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://other.acme.example.com" } } }
      """
    When "wiki" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/service" is "wiki"

  @operation:createGatewayRoute:422
  Scenario Outline: A URL the gateway must not reach is refused
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "<url>" } } }
      """
    When "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

    Examples:
      | url                                 |
      | http://orders.acme.example.com      |
      | https://user:pass@orders.example    |
      | https://orders.example/?debug=1     |
      | https://127.0.0.1/                  |
      | https://169.254.169.254/latest      |
      | https://[::1]/                      |

  @operation:createGatewayRoute:422
  Scenario: A certificate authority that is no PEM is refused
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com", "certificateAuthority": "not a certificate" } } }
      """
    When "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/certificateAuthority"

  @operation:createGatewayRoute:400
  Scenario Outline: A target name that cannot be a path segment is a bad request
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "<target>", "url": "https://orders.acme.example.com" } } }
      """
    When "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

    Examples:
      | target     |
      | Orders     |
      | 1orders    |
      | orders/new |
      |            |

  @operation:createGatewayRoute:403
  Scenario: A user of the organization registers no route
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    When "alice" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema

  @operation:createGatewayRoute:403
  Scenario: A service account of the organization registers no route
    Given the organization "acme" has the service account "robot"
    And the service account "robot" of "acme" got an access token for "platform" as "robotToken"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    When "robotToken" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:createGatewayRoute:403
  Scenario: A service that acts for another service registers no route below its slug
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=wiki
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "received"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={received}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "wiki-for-notes" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    When "wiki-for-notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:createGatewayRoute:401
  Scenario: Without a credential nobody registers one
    Given the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    When I send POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createGatewayRoute:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "gateway-routes", "attributes": { "target": "orders", "url": "https://orders.acme.example.com" } } }
      """
    When "notes" sends POST "/api/platform/v1/gateway-routes" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
