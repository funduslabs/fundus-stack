Feature: The gateway looks up the customer services of a tenant
  `service-gateway` asks for the customer services of the tenant of a request
  with the header `X-Fundus-Lookup: customer-services`: where each is, the
  certificate authority of its server certificate and whether it is active.
  A service whose manifest the platform has not read (these services have no
  reachable server) is `disabled` until it has a valid one
  (`customerServiceManifest.feature`).
  The answer needs the valid credential of the call the gateway routes and
  holds only the services of the tenant of that credential, whatever the
  host. Only the gateway asks:
  it removes the header from the requests of clients.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "https://orders.acme.example.com", "certificateAuthority": "{customerAuthority}", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-globex", "url": "https://globex.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-services" to tenant "globex"
    And the requests of the scenario go to the platform behind the gateway

  Scenario: The gateway gets the services of the tenant by slug
    Given the request header "X-Fundus-Lookup" is "customer-services"
    And "bobJwt" carries the gateway's JWT for the session of "bob" in "acme"
    When "bobJwt" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 200
    And the response value "/services/0/slug" is "x-invoices"
    And the response value "/services/0/url" is "https://invoices.acme.example.com"
    And the response value "/services/0/status" is "disabled"
    And the response has the value "/services/0/certificateAuthority"
    And the response value "/services/1/slug" is "x-orders"
    And the response value "/services/1/status" is "disabled"
    And the response has no value "/services/2"

  Scenario: Another tenant sees only its own services
    Given the request header "X-Fundus-Lookup" is "customer-services"
    And "garyJwt" carries the gateway's JWT for the session of "gary" in "globex"
    When "garyJwt" sends GET "/api/platform/v1/organization/customer-services" to tenant "globex"
    Then the response status is 200
    And the response value "/services/0/slug" is "x-globex"
    And the response has no value "/services/1"

  Scenario: The tenant comes from the JWT, never from the host
    Given the request header "X-Fundus-Lookup" is "customer-services"
    And "garyJwt" carries the gateway's JWT for the session of "gary" in "globex"
    When "garyJwt" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 200
    And the response value "/services/0/slug" is "x-globex"
    And the response has no value "/services/1"

  Scenario: Without a credential the lookup answers nothing
    Given the request header "X-Fundus-Lookup" is "customer-services"
    When I send GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: An unknown lookup is a bad request
    Given the request header "X-Fundus-Lookup" is "tokens"
    And "aliceJwt" carries the gateway's JWT for the session of "alice" in "acme"
    When "aliceJwt" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: Only GET looks something up
    Given the request header "X-Fundus-Lookup" is "customer-services"
    And "aliceJwt" carries the gateway's JWT for the session of "alice" in "acme"
    When "aliceJwt" sends DELETE "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 405
    And the response is the error "method_not_allowed"
