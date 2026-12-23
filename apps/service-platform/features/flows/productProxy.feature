Feature: The gateway forwards calls to products
  Every request to `/api/<slug>/…` of a product goes through the gateway,
  which asks the platform whether it may go on: the tenant comes from the
  host, the caller authenticates with a session or the access token of a service
  account for the product and the product must be enabled for the organization (else
  `404`, the answer of a product that does not exist). Neither the gateway
  nor the platform checks a permission: the product does. A path that is not
  in normalized form is refused with `400` first. The
  platform mints a JWT (`aud` the product, 60 s), passes the trace
  context, limits per tenant and credential, and forwards
  the request; the product verifies the JWT against the JWKS. Answers are
  streamed (Streamable HTTP and SSE): only the status and
  headers must arrive within the gateway's `forwardTimeout` (10 s in tests), a
  streamed answer is closed when it stays silent for `forwardIdleTimeout`
  (1 s in tests), a stream of server-sent events only when it stays silent
  for `eventStreamIdleTimeout` (5 s in tests), and a client that goes away
  cancels the request to the product.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "notes" is enabled for the organization "acme"

  @smoke
  Scenario: A caller with the use permission reaches the product with a JWT
    Given "alice" gave the permission "notes.use" to "bob" in "acme"
    And the request header "traceparent" is "00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01"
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
    And the platform JWT claim "client_id" is "platform"
    And the platform JWT header "typ" is "at+jwt"
    And the platform JWT claim "tenantId" is "{acme.id}"
    And the platform JWT claim "iss" is "http://{acme.host}/"
    And the platform JWT expires 60 seconds after it was issued
    And the stub product request header "traceparent" starts with "00-0af7651916cd43dd8448eb211c80319c-"
    And the stub product request has no header "cookie"
    And the stub product request has no header "x-request-id"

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

  @smoke
  Scenario: Service accounts call products with an access token for the product
    Given the organization "acme" has the service account "robot" with the permissions "notes.use"
    And the service account "robot" of "acme" got an access token for "notes" as "robotNotes"
    When "robotNotes" sends GET "/api/notes/sync" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/notes/sync" with a valid platform JWT
    And the platform JWT claim "sub" is "{robot.id}"
    And the platform JWT claim "client_id" is "{robot.id}"

  Scenario: The gateway checks no permission, the product does
    When "bob" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/notes/notebooks" with a valid platform JWT
    When "bob" sends GET "/api/notes/admin/settings" to tenant "acme"
    Then the response status is 200

  Scenario: Every request passes the gateway, the platform's own included
    When "alice" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response header "Via" is "1.1 fundus-gateway"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    And the response header "Via" is "1.1 fundus-gateway"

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

  Scenario: A product that is not enabled answers like one that does not exist
    When "alice" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response value "/errors/0/detail" is "No operation has the path /api/wiki/pages."
    And the stub product received no request for "/wiki/pages"
    When "alice" sends GET "/api/nonexistent/pages" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response value "/errors/0/detail" is "No operation has the path /api/nonexistent/pages."
    When "alice" sends GET "/api/platform/v1/nonexistent" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response value "/errors/0/detail" is "No operation has the path /api/platform/v1/nonexistent."

  Scenario: A product that is not enabled is not found even when it is not available
    When "alice" sends GET "/api/offline/anything" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A product that is enabled for another organization is not found here
    Given an organization "globex" with the owner "gina"
    And the product "wiki" is enabled for the organization "globex"
    When "alice" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 404
    And the stub product received no request for "/wiki/pages"
    When "gina" sends GET "/api/wiki/pages" to tenant "globex"
    Then the response status is 200

  Scenario: A product that is disabled refuses access, keeping the assignments
    Given the product "wiki" is enabled for the organization "acme"
    And "alice" gave the permission "wiki.use" to "bob" in "acme"
    When "bob" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 200
    Given the product "wiki" is not enabled any more for the organization "acme"
    When "bob" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    When "alice" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 404
    Given the product "wiki" is enabled for the organization "acme"
    When "bob" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 200

  Scenario: Products that cannot be served are unavailable
    Given the product "offline" is enabled for the organization "acme"
    And the product "legacy" is enabled for the organization "acme"
    And the product "ungated" is enabled for the organization "acme"
    And the product "copycat" is enabled for the organization "acme"
    And the product "moved" is enabled for the organization "acme"
    And the product "garbled" is enabled for the organization "acme"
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

  Scenario: Unknown products, the operator address and missing credentials are refused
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
    Given the product "wiki" is enabled for the organization "acme"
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
    And the stream ended after 27 events

  Scenario: An MCP session over Streamable HTTP streams the answer of a tool call through the gateway
    Given the organization "acme" has the service account "robot" with the permissions "notes.use"
    And the service account "robot" of "acme" got an access token for "notes" as "robotNotes"
    And the request header "Accept" is "application/json, text/event-stream"
    And the request header "Content-Type" is "application/json"
    And the request body is:
      """
      { "jsonrpc": "2.0", "id": 1, "method": "initialize", "params": { "protocolVersion": "2025-11-25", "capabilities": {}, "clientInfo": { "name": "test", "version": "1.0.0" } } }
      """
    And "robotNotes" sends POST "/api/notes/mcp" to tenant "acme"
    And the response status is 200
    And I remember the response header "Mcp-Session-Id" as "mcpSession"
    And the request header "Accept" is "application/json, text/event-stream"
    And the request header "Content-Type" is "application/json"
    And the request header "Mcp-Session-Id" is "{mcpSession}"
    And the request body is:
      """
      { "jsonrpc": "2.0", "id": 7, "method": "tools/call", "params": { "name": "search", "_meta": { "progressToken": "search-7" } } }
      """
    When "robotNotes" posts to the stream "/api/notes/mcp" of tenant "acme"
    Then the response status is 200
    And the response content type is "text/event-stream"
    And the response header "Via" is "1.1 fundus-gateway"
    And the stream ended after 27 events
    And the stub product received POST "/notes/mcp" with a valid platform JWT
    And the stub product request header "mcp-session-id" is "{mcpSession}"

  Scenario: A streamed answer that stays silent is closed after the idle timeout
    When "alice" reads the stream "/api/notes/download/idle" of tenant "acme"
    Then the response status is 200
    And the stream broke off after 1 event
    And the stub product saw its answer to "/notes/download/idle" closed within 3000 ms

  Scenario: The status of a stream that is silent from the start still reaches the client
    When "alice" reads the stream "/api/notes/download/silent" of tenant "acme"
    Then the response status is 200
    And the stream broke off after 0 events
    And the stub product saw its answer to "/notes/download/silent" closed within 3000 ms

  Scenario: A stream of server-sent events stays open through a silence shorter than its idle timeout
    When "alice" reads the stream "/api/notes/stream/idle" of tenant "acme"
    Then the response status is 200
    And the response content type is "text/event-stream"
    And the stream ended after 2 events

  Scenario: A stream of server-sent events that is silent from the start stays open
    When "alice" reads the stream "/api/notes/stream/silent" of tenant "acme"
    Then the response status is 200
    And the stream ended after 1 event

  Scenario: A stream of server-sent events whose service hangs is closed after its idle timeout
    When "alice" reads the stream "/api/notes/stream/dead" of tenant "acme"
    Then the response status is 200
    And the stream broke off after 1 event
    And the stub product saw its answer to "/notes/stream/dead" closed within 7000 ms

  Scenario: A client that goes away cancels the request to the product
    When "alice" reads the stream "/api/notes/stream/endless" of tenant "acme" and closes it after 2 events
    Then the stream broke off after 2 events
    And the stub product saw its answer to "/notes/stream/endless" closed within 1000 ms

  Scenario: A client that goes away before the product answers cancels the request too
    When "alice" reads the stream "/api/notes/slow" of tenant "acme" and closes it after 300 ms
    Then the stub product saw its answer to "/notes/slow" closed within 1000 ms
