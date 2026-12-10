Feature: The proxy to products
  Every request to `/api/<slug>/…` of a product goes through the platform
  (ADR G-0011 §6.6): the tenant comes from the host, the caller
  authenticates with a session, personal access token or API token, the
  organization's license must give access and the caller must hold
  `<namespace>.use` and the permission of the matching API route rule
  with the longest prefix (on segment boundaries); a path that is not in
  normalized form is refused with `400` first (ADR G-0016 §6.1.7). The
  platform mints a JWT (`aud` the product, 60 s), passes the trace
  context and request id, limits per tenant and credential, and forwards
  the request; the product verifies the JWT against the JWKS. Answers are
  streamed (Streamable HTTP and SSE, ADR G-0012 §7.2): only the status and
  headers must arrive within `durations.proxyTimeout` (2 s in tests), a
  stream is closed when it stays silent for `durations.proxyIdleTimeout`
  (1 s in tests), and a client that goes away cancels the request to the
  product.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has a license for "notes"

  Scenario: A licensed caller with the use permission reaches the product with a JWT
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    And the request header "traceparent" is "00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01"
    And the request header "X-Request-Id" is "req_proxy{scenario}"
    When "bob" sends GET "/api/notes/notebooks?limit=5" to tenant "acme"
    Then the response status is 200
    And the response header "x-stub-product" is "notes"
    And the response body contains:
      """
      { "ok": true, "path": "/notes/notebooks?limit=5" }
      """
    And the stub product received GET "/notes/notebooks?limit=5" with a valid platform JWT
    And the platform JWT claim "aud" is "notes"
    And the platform JWT claim "sub" is "{bob.id}"
    And the platform JWT claim "principalType" is "user"
    And the platform JWT claim "tenantId" is "{acme.id}"
    And the platform JWT claim "iss" is "http://{acme.slug}.platform.test/"
    And the platform JWT expires 60 seconds after it was issued
    And the stub product request header "x-request-id" is "req_proxy{scenario}"
    And the stub product request header "traceparent" starts with "00-0af7651916cd43dd8448eb211c80319c-"
    And the stub product request has no header "cookie"

  Scenario: Bodies, methods and statuses pass through
    Given the request header "Content-Type" is "application/json"
    And the request body is:
      """
      { "title": "Ideas" }
      """
    When "alice" sends POST "/api/notes/teapot" to tenant "acme"
    Then the response status is 418
    And the response body contains:
      """
      { "body": "{ \"title\": \"Ideas\" }" }
      """

  Scenario: Methods no platform route uses pass through too
    When "alice" sends PUT "/api/notes/pages/1" to tenant "acme"
    Then the response status is 200
    And the stub product received PUT "/notes/pages/1" with a valid platform JWT

  Scenario: Service accounts call products with their API token
    Given the organization "acme" has the service account "robot" with the permissions "notes.use"
    When "robot" sends GET "/api/notes/sync" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/notes/sync" with a valid platform JWT
    And the platform JWT claim "principalType" is "service_account"
    And the platform JWT claim "sub" is "{robot.id}"

  Scenario: A caller without the use permission is refused
    When "bob" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the stub product received no request for "/notes/notebooks"

  Scenario: A route rule of the manifest needs its permission
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    When "bob" sends GET "/api/notes/admin/settings" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    When "bob" sends GET "/api/notes/admin" to tenant "acme"
    Then the response status is 403
    When "bob" sends POST "/api/notes/admin/help" to tenant "acme"
    Then the response status is 403
    And the stub product received no request for "/notes/admin/settings"
    Given "alice" gave the permission "notes.manage" to "bob" in "acme"
    When "bob" sends GET "/api/notes/admin/settings" to tenant "acme"
    Then the response status is 200

  Scenario: A rule matches on segment boundaries and the longest prefix wins
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    When "bob" sends GET "/api/notes/administrators" to tenant "acme"
    Then the response status is 200
    When "bob" sends GET "/api/notes/admin/help/topics" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/notes/admin/help/topics" with a valid platform JWT

  Scenario Outline: A path that is not in normalized form is refused before it is matched
    When "alice" sends GET "<path>" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

    Examples:
      | path                           |
      | /api/notes//admin/settings     |
      | /api/notes/%2e%2e/admin        |
      | /api/notes/x/%2E/admin         |
      | /api/notes/admin%2Fsettings    |
      | /api/notes/admin%5csettings    |
      | /api/notes/%61dmin/settings    |

  Scenario: A product the organization holds no license of is refused
    When "alice" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 403
    And the response is the error "product_not_licensed"
    And the stub product received no request for "/wiki/pages"

  Scenario: A license that expired refuses access, keeping the assignments
    Given the organization "acme" has a license for "wiki"
    And "alice" gave the permission "wiki.use" to "bob" in "acme"
    When "bob" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 200
    Given "olga" is signed in as an operator
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses/{wiki.license}"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{wiki.license}", "attributes": { "status": "cancelled" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{wiki.license}"
    When "bob" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 403
    And the response is the error "product_not_licensed"

  Scenario: Products that cannot be served are unavailable
    Given the organization "acme" has a license for "offline"
    When "alice" sends GET "/api/offline/anything" to tenant "acme"
    Then the response status is 503
    And the response is the error "product_unavailable"
    When "alice" sends GET "/api/legacy/anything" to tenant "acme"
    Then the response status is 503
    When "alice" sends GET "/api/ungated/anything" to tenant "acme"
    Then the response status is 503
    When "alice" sends GET "/api/copycat/anything" to tenant "acme"
    Then the response status is 503
    When "alice" sends GET "/api/moved/anything" to tenant "acme"
    Then the response status is 503
    When "alice" sends GET "/api/garbled/anything" to tenant "acme"
    Then the response status is 503

  Scenario: A product that fails or is too slow is a gateway error
    When "alice" sends GET "/api/notes/broken" to tenant "acme"
    Then the response status is 502
    And the response is the error "bad_gateway"
    When "alice" sends GET "/api/notes/slow" to tenant "acme"
    Then the response status is 504
    And the response is the error "gateway_timeout"

  Scenario: Unknown products, the base host and missing credentials are refused
    When "alice" sends GET "/api/crm/contacts" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    When I send GET "/api/notes/notebooks"
    Then the response status is 404
    When I send GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: A product JWT is no credential for the proxy
    Given "alice" sends GET "/api/notes/first" to tenant "acme"
    And the stub product received GET "/notes/first" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And "replayer" uses the bearer token "{forwarded}"
    When "replayer" sends GET "/api/notes/again" to tenant "acme"
    Then the response status is 401

  Scenario: Calls are limited per credential
    Given the organization "acme" has a license for "wiki"
    When "alice" sends GET "/api/wiki/one" to tenant "acme"
    And "alice" sends GET "/api/wiki/two" to tenant "acme"
    And "alice" sends GET "/api/wiki/three" to tenant "acme"
    Then the response status is 200
    When "alice" sends GET "/api/wiki/four" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "Retry-After"

  Scenario: A streamed answer longer than the proxy timeout reaches the client completely
    When "alice" reads the stream "/api/notes/stream/long" of tenant "acme"
    Then the response status is 200
    And the response content type is "text/event-stream"
    And the stream ended after 8 events

  Scenario: A streamed answer that stays silent is closed after the idle timeout
    When "alice" reads the stream "/api/notes/stream/idle" of tenant "acme"
    Then the response status is 200
    And the stream broke off after 1 event
    And the stub product saw its answer to "/notes/stream/idle" closed within 3000 ms

  Scenario: The status of a stream that is silent from the start still reaches the client
    When "alice" reads the stream "/api/notes/stream/silent" of tenant "acme"
    Then the response status is 200
    And the stream broke off after 0 events
    And the stub product saw its answer to "/notes/stream/silent" closed within 3000 ms

  Scenario: A client that goes away cancels the request to the product
    When "alice" reads the stream "/api/notes/stream/endless" of tenant "acme" and closes it after 2 events
    Then the stream broke off after 2 events
    And the stub product saw its answer to "/notes/stream/endless" closed within 1000 ms

  Scenario: A client that goes away before the product answers cancels the request too
    When "alice" reads the stream "/api/notes/slow" of tenant "acme" and closes it after 300 ms
    Then the stub product saw its answer to "/notes/slow" closed within 1000 ms
