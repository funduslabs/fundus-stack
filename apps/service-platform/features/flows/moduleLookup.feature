Feature: The gateway looks up the modules of a tenant
  `service-gateway` asks for the modules of the tenant of a request with the
  header `X-Fundus-Lookup: modules`: the address of each module's server in
  the order of the module list, for the module proxy, and the active local
  modules of the user who sends the request, for the Content Security Policy
  of the host page. The answer needs the valid credential of the call the
  gateway routes and holds only the modules of the tenant of that
  credential, whatever the host. Only
  the gateway asks: it removes the header from the requests of clients.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the organization "acme" has the member "bob"
    And the product "wiki" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "url": "https://orders.acme.example.com", "status": "disabled" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "name": "Invoices", "url": "https://invoices.acme.example.com" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-globex", "name": "Globex", "url": "https://globex.example.com" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-modules" to tenant "globex"
    And the requests of the scenario go to the platform behind the gateway

  Scenario: The gateway gets the active modules of the tenant in the order of the module list
    Given the request header "X-Fundus-Lookup" is "modules"
    And "bobJwt" carries the gateway's JWT for the session of "bob" in "acme"
    When "bobJwt" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 200
    And the response value "/modules/0/slug" is "notes"
    And the response value "/modules/0/source" is "installation"
    And the response has the value "/modules/0/url"
    And the response value "/modules/1/slug" is "wiki"
    And the response value "/modules/2/slug" is "x-invoices"
    And the response value "/modules/2/source" is "tenant"
    And the response value "/modules/2/url" is "https://invoices.acme.example.com"
    And the response has no value "/modules/3"
    And the response has no value "/localModules/0"

  Scenario: The gateway gets the active local modules of the user who is allowed to have them
    Given the requests of the scenario go through the gateway again
    And "alice" gave the permission "platform.develop_modules" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "notes", "url": "http://127.0.0.1:5174", "isEnabled": false } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "modules"
    And "bobJwt" carries the gateway's JWT for the session of "bob" in "acme"
    When "bobJwt" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 200
    And the response value "/localModules/0/slug" is "x-invoices"
    And the response value "/localModules/0/url" is "http://localhost:5173"
    And the response has no value "/localModules/1"
    And the response value "/modules/2/url" is "https://invoices.acme.example.com"

  Scenario: A local module is only for the user who entered it
    Given the requests of the scenario go through the gateway again
    And "alice" gave the permission "platform.develop_modules" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "local-modules", "attributes": { "slug": "x-invoices", "url": "http://localhost:5173" } } }
      """
    And "bob" sends POST "/api/platform/v1/auth/local-modules" to tenant "acme"
    Then the response status is 201
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "modules"
    And "aliceJwt" carries the gateway's JWT for the session of "alice" in "acme"
    When "aliceJwt" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 200
    And the response has no value "/localModules/0"

  Scenario: Another tenant sees only its own modules
    Given the request header "X-Fundus-Lookup" is "modules"
    And "garyJwt" carries the gateway's JWT for the session of "gary" in "globex"
    When "garyJwt" sends GET "/api/platform/v1/organization/modules" to tenant "globex"
    Then the response status is 200
    And the response value "/modules/0/slug" is "x-globex"
    And the response has no value "/modules/1"

  Scenario: The tenant comes from the JWT, never from the host
    Given the request header "X-Fundus-Lookup" is "modules"
    And "garyJwt" carries the gateway's JWT for the session of "gary" in "globex"
    When "garyJwt" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 200
    And the response value "/modules/0/slug" is "x-globex"
    And the response has no value "/modules/1"

  Scenario: Without a credential the lookup answers nothing
    Given the request header "X-Fundus-Lookup" is "modules"
    When I send GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
