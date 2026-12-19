Feature: The policy of the host page allows the local modules of its user
  A developer who holds `platform.develop_modules` can enter a module that
  runs on their own machine. The browser loads it straight from that
  address, so the gateway adds the address to the Content Security Policy
  of the host page, with the WebSocket of its development server, for this
  user only, and only while the module is switched on and the user holds
  the permission.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.develop_modules" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And the response status is 201
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "notes", "url": "http://127.0.0.1:5174", "isEnabled": false } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And the response status is 201

  Scenario: The developer's page allows the address of their active local module
    When "bob" sends GET "/notes/notebooks" to tenant "acme"
    Then the response status is 200
    And the response header "content-security-policy" matches "^default-src 'self'; script-src 'self' http://localhost:5173; style-src 'self' 'nonce-[\w-]{43}' http://localhost:5173; img-src 'self' data: http://localhost:5173; font-src 'self' http://localhost:5173; connect-src 'self' http://localhost:5173 ws://localhost:5173; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'$"
    And the page carries the style nonce of its Content Security Policy

  Scenario: Another user of the same tenant gets the policy without it
    When "alice" sends GET "/notes/notebooks" to tenant "acme"
    Then the response status is 200
    And the response header "content-security-policy" matches "^default-src 'self'; script-src 'self'; style-src 'self' 'nonce-[\w-]{43}'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'$"

  Scenario: A developer whose permission was withdrawn gets the policy without it
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.develop_modules" } ] }
      """
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    And the response status is 204
    When "bob" sends GET "/notes/notebooks" to tenant "acme"
    Then the response status is 200
    And the response header "content-security-policy" matches "^default-src 'self'; script-src 'self'; style-src 'self' 'nonce-[\w-]{43}'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'$"
