@replica
Feature: The proxy forwards a proxy route to a target outside the installation
  A service of the installation opens a target to the signed-in callers of
  an organization at `/api/<slug>/v1/proxy/<target>/…` (note "Connector
  request flow", Route through the API gateway). The route is off until the
  service switches it on, and a route that does not exist, is off, or is of
  another organization answers `404`, like an unknown path; switching it
  takes effect with the next call. The proxy reaches the target over mutual
  TLS with the client certificate of the organization, and sends a JWT whose
  `aud` is `<slug>/<target>` and no other credential: no cookie, no opaque
  token. Like every URL a tenant may have entered (policy § 9.5 (6)), the
  target passes the address guard of the way out on the address the proxy
  dials. What the proxy answers itself because it cannot reach the target
  is `502` with `X-Fundus-<Slug>-Error`; the answers of the target pass
  unchanged, but for the cookies it would set on the organization's origin.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "acme"
    And a customer server that trusts only the client certificates of "acme"
    And the service "notes" registered the proxy route "orders" of "acme" to the customer server
    And the platform and its proxy connect over mutual TLS

  @smoke
  Scenario: A route is off until it is switched on, and switching it needs no restart
    When "alice" sends GET "/api/notes/v1/proxy/orders/v1/orders?limit=5" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the customer server received 0 requests
    When the service "notes" switches the proxy route "orders" of "acme" on
    And "alice" sends GET "/api/notes/v1/proxy/orders/v1/orders?limit=5" to tenant "acme"
    Then the response status is 200
    And the response header "via" is "1.1 fundus-proxy"
    And the customer server received "/v1/orders?limit=5" through the route with the client certificate of "acme", a JWT for "notes/orders" and no other credential
    When the service "notes" switches the proxy route "orders" of "acme" off
    And "alice" sends GET "/api/notes/v1/proxy/orders/v1/orders" to tenant "acme"
    Then the response status is 404
    And the customer server received 1 request

  Scenario: A route to a blocked address answers that it is blocked, and the target receives nothing
    Given the product "notes" holds a credential for "acme"
    And the service "notes" switches the proxy route "orders" of "acme" on
    And the service "notes" registered the address "{customerServerUrl}" in "acme"
    And the service "notes" blocks that address in "acme"
    When "alice" sends GET "/api/notes/v1/proxy/orders/v1/orders" to tenant "acme"
    Then the response status is 502
    And the response is the error "outbound_address_blocked"

  Scenario: A target nobody registered does not exist
    When "alice" sends GET "/api/notes/v1/proxy/billing/v1/orders" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    When "alice" sends GET "/api/notes/v1/proxy/Orders/v1/orders" to tenant "acme"
    Then the response status is 404

  Scenario: The route of one organization does not exist for another
    Given the service "notes" switches the proxy route "orders" of "acme" on
    When "gary" sends GET "/api/notes/v1/proxy/orders/v1/orders" to tenant "globex"
    Then the response status is 404
    And the response is the error "not_found"
    And the customer server received 0 requests

  Scenario: A route of a product the organization disabled does not exist
    Given the service "notes" switches the proxy route "orders" of "acme" on
    And the product "notes" is not enabled any more for the organization "acme"
    When "alice" sends GET "/api/notes/v1/proxy/orders/v1/orders" to tenant "acme"
    Then the response status is 404
    And the customer server received 0 requests

  Scenario: Without a sign-in nobody reaches the target
    Given the service "notes" switches the proxy route "orders" of "acme" on
    When I send GET "/api/notes/v1/proxy/orders/v1/orders" to tenant "acme"
    Then the response status is 401
    And the customer server received 0 requests

  Scenario: A service account reaches the target with its token for the service
    Given the service "notes" switches the proxy route "orders" of "acme" on
    And the organization "acme" has the service account "robot"
    And the service account "robot" of "acme" got an access token for "notes" as "robotNotes"
    When "robotNotes" sends GET "/api/notes/v1/proxy/orders/v1/orders" to tenant "acme"
    Then the response status is 200
    And the customer server received "/v1/orders" through the route with the client certificate of "acme", a JWT for "notes/orders" and no other credential

  Scenario: A write with a session cookie from another origin never reaches the target
    Given the service "notes" switches the proxy route "orders" of "acme" on
    And the request header "Origin" is "https://evil.example"
    And the request body is:
      """
      { "order": 1 }
      """
    When "alice" sends POST "/api/notes/v1/proxy/orders/v1/orders" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the customer server received 0 requests
    Given the request body is:
      """
      { "order": 1 }
      """
    When "alice" sends POST "/api/notes/v1/proxy/orders/v1/orders" to tenant "acme"
    Then the response status is 200
    And the customer server received the body "{ \"order\": 1 }"

  Scenario: Server-sent events of the target are streamed
    Given the service "notes" switches the proxy route "orders" of "acme" on
    When "alice" sends GET "/api/notes/v1/proxy/orders/events" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/event-stream"
    And the response text contains "data: one"
    And the response text contains "data: two"

  Scenario: An error of the target passes unchanged, without its cookie
    Given the service "notes" switches the proxy route "orders" of "acme" on
    When "alice" sends GET "/api/notes/v1/proxy/orders/status/418" to tenant "acme"
    Then the response status is 418
    And the response body contains:
      """
      { "error": "from the target" }
      """
    And the response sets no cookie "target"
    And the response has no header "x-fundus-notes-error"

  Scenario: A target that cannot be reached answers 502 with the error header of the service
    Given a port at a private address that closes every connection
    And the service "notes" registered the proxy route "closed" of "acme" to "{closedTargetUrl}", switched on
    When "alice" sends GET "/api/notes/v1/proxy/closed/v1/orders" to tenant "acme"
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the response header "x-fundus-notes-error" is "notes_unreachable"

  Scenario: A target in a network of the installation answers 502, and the proxy opens no connection
    Given a customer server on every address of this machine, loopback included, that trusts "acme"
    When "notes" registers, switches on and "alice" calls each of these proxy routes of tenant "acme":
      | target  | url                            |
      | cluster | https://10.213.0.5/            |
      | nat64   | https://[64:ff9b::10.213.0.5]/ |
      | blocked | https://192.0.2.1/             |
    Then each answered 502 "bad_gateway", and the proxy refused its address before connecting
    And no client of "acme" reached the customer server on every address

  Scenario: A host name that resolves to an internal address is refused on the address dialled (DNS rebinding)
    The URL names no address, so nothing about it is refused when the route
    is registered. The proxy checks the addresses the name resolves to when
    it dials, and it follows no redirect, so neither a name that pointed
    elsewhere before nor an answer of the target leads to an internal address.

    Given a customer server on every address of this machine, loopback included, that trusts "acme"
    When "notes" registers, switches on and "alice" calls each of these proxy routes of tenant "acme":
      | target | url                              |
      | named  | https://localhost:{internalPort} |
    Then each answered 502 "bad_gateway", and the proxy refused its address before connecting
    And no client of "acme" reached the customer server on every address
