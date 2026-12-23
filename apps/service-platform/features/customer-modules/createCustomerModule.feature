Feature: Register a customer module
  Admins with `platform.manage_modules` (owners for now) register a module
  their organization runs itself: a slug that starts with `x-` and is unique
  in the organization, a name, an optional description and the `https` URL of
  the module. The module belongs to the
  organization alone; two organizations may use the same slug.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:createCustomerModule:201
  @event:platform.customer_module.created
  Scenario: An owner registers a customer module and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.customer_module.*"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 201
    And the response value "/data/type" is "customer-modules"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response value "/data/attributes/url" is "https://invoices.acme.example.com"
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/name" is "Invoices"
    And the response value "/data/attributes/description" is ""
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "module"
    And the webhook receiver receives a delivery of "platform.customer_module.created"
    And the delivery value "/data/customerModuleId" is "{module}"
    And the delivery value "/data/slug" is "x-invoices"

  @operation:createCustomerModule:201
  Scenario: A module can be registered switched off, with a path and a description
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-ap", "url": "https://acme.example.com:8443/finance", "name": "Accounts payable", "description": "Pays what is due.", "status": "disabled" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "disabled"
    And the response value "/data/attributes/description" is "Pays what is due."

  @operation:createCustomerModule:201
  Scenario: The same slug in two organizations is allowed
    Given an organization "globex" with the owner "gary"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And I remember the response value "/data/id" as "acmeService"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.globex.example.com", "name": "Invoices" } } }
      """
    When "gary" sends POST "/api/platform/v1/organization/customer-modules" to tenant "globex"
    Then the response status is 201
    And the response value "/data/attributes/url" is "https://invoices.globex.example.com"
    And I remember the response value "/data/id" as "globexService"
    When "alice" sends GET "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response lists the resources "{acmeService}" in this order
    When "gary" sends GET "/api/platform/v1/organization/customer-modules" to tenant "globex"
    Then the response lists the resources "{globexService}" in this order

  @operation:createCustomerModule:201 @operation:createCustomerModule:409
  Scenario: A slug the organization has is a conflict
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://other.acme.example.com", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 409
    And the response is the error "customer_module_slug_taken"
    And the error source pointer is "/data/attributes/slug"
    And the response matches the documented schema

  @operation:createCustomerModule:400
  Scenario Outline: A slug that does not start with x- or is no name is refused
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "<slug>", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the error source pointer is "/data/attributes/slug"
    And the response matches the documented schema

    Examples:
      | slug       |
      | invoices   |
      | notes      |
      | x-         |
      | X-Invoices |
      | x-in voice |

  @operation:createCustomerModule:422
  Scenario Outline: A URL that cannot be used is refused
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "<url>", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

    Examples:
      | url                                       |
      | http://invoices.acme.example.com          |
      | ftp://invoices.acme.example.com           |
      | https://alice:secret@acme.example.com     |
      | https://invoices.acme.example.com?key=1   |
      | https://invoices.acme.example.com/#top    |
      | https://127.0.0.1:8443                    |
      | https://[::1]/                            |
      | https://169.254.169.254/                  |

  @operation:createCustomerModule:400
  Scenario: A text that is no URL is a bad request
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "invoices", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/url"

  @operation:createCustomerModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createCustomerModule:201 @operation:createCustomerModule:409
  Scenario: A retry while the first request still runs is a conflict
    Given SpiceDB stops answering
    And the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When "alice" starts sending POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And 300 milliseconds pass
    Given the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 409
    And the response is the error "idempotency_key_in_use"
    When SpiceDB answers again
    Then the request I started answers 201

  @operation:createCustomerModule:401
  Scenario: Without a session nobody registers a module
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When I send POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:createCustomerModule:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
