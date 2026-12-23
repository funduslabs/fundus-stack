@replica
Feature: The module proxy reaches the customer modules of a tenant over mutual TLS
  The files of a customer module come from the server at the URL its
  registration names, which the browser never reaches. The gateway presents
  the client certificate of the tenant's own authority, trusts only a public
  authority for the server, or the one a service registered for its address
  (`privateAuthorities.feature`), and, like for every URL a tenant entered (policy
  § 9.5 (6)), checks the address it dials against the address guard of the
  way out: the networks of the installation's cluster (`10.213.0.0/16` in
  tests) and blocked networks (`192.0.2.0/24`) answer `502`, and no
  connection is opened.

  Background:
    Given an organization "acme" with the owner "alice"
    And a server of a customer at a private address over HTTPS that asks for a client certificate of "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "url": "{target}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the response status is 201
    And the platform and its gateway connect over mutual TLS

  @smoke
  Scenario: A file of a customer module comes from its server with the tenant's client certificate
    When "alice" sends GET "/_modules/x-orders/module.js" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/javascript"
    And the response header "cache-control" is "private, no-cache"
    And the customer's server received 1 request
    And the customer's server received the client certificate of "acme"
    And the customer's server received no header "cookie"

  Scenario: A customer module in a network of the installation answers 502, and the gateway opens no connection
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-cluster", "name": "Cluster", "url": "https://10.213.0.5" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the response status is 201
    When "alice" sends GET "/_modules/x-cluster/module.js" to tenant "acme"
    Then the response status is 502
    And the response is the error "bad_gateway"
    And the customer's server received no request

  Scenario: The administration loads a switched-off customer module for its checks, which the module list does not serve
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-draft", "name": "Draft", "url": "{target}", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the response status is 201
    When "alice" sends GET "/_modules/_check/x-draft/module.js" to tenant "acme"
    Then the response status is 200
    And the response content type is "text/javascript"
    And the response header "cache-control" is "no-store"
    And the response header "x-content-type-options" is "nosniff"
    And the customer's server received the client certificate of "acme"
    And the customer's server received no header "cookie"
    When "alice" sends GET "/_modules/x-draft/module.js" to tenant "acme"
    Then the response status is 404
    And the customer's server received 1 request

  Scenario: A user without platform.manage_modules gets no customer module for checks
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/_modules/_check/x-orders/module.js" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the customer's server received no request

  Scenario: A file for the checks is fetched every time and kept nowhere, and a module the tenant has not registered is 404
    When "alice" sends GET "/_modules/_check/x-orders/static/app.0123abcd.js" to tenant "acme"
    Then the response status is 200
    And the response header "cache-control" is "no-store"
    When "alice" sends GET "/_modules/_check/x-orders/static/app.0123abcd.js" to tenant "acme"
    Then the response status is 200
    And the response header "cache-control" is "no-store"
    And the customer's server received 2 requests
    When "alice" sends GET "/_modules/_check/x-unknown/module.js" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
