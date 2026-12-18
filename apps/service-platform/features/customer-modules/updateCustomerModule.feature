Feature: Change, disable or enable a customer module
  Admins with `platform.manage_modules` change the name, the description and the URL
  of a customer module, or switch it off and on, with the ETag they
  last read. Every change emits `platform.customer_module.updated`; the slug
  never changes.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.customer_module.updated"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And I remember the response value "/data/id" as "module"
    And I remember the response header "ETag" as "etag"

  @operation:updateCustomerModule:200
  Scenario: An owner changes the name, the description and the URL
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "name": "Billing", "description": "All invoices.", "url": "https://invoices.acme.example.org:8443" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Billing"
    And the response value "/data/attributes/description" is "All invoices."
    And the response value "/data/attributes/url" is "https://invoices.acme.example.org:8443"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.customer_module.updated" whose "/data/customerModuleId" is "{module}"
    And the delivery value "/data/changed" is "[\"name\",\"description\",\"url\"]"

  @operation:updateCustomerModule:200
  Scenario: A disabled module stays registered until it is enabled again
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "disabled"
    And I remember the response header "ETag" as "disabled"
    Given the request header "If-Match" is "{disabled}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"

  @operation:updateCustomerModule:200
  Scenario: The slug is not changed
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "slug": "x-other", "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/slug" is "x-invoices"

  @operation:updateCustomerModule:200
  @event:platform.customer_module.updated
  Scenario: Nothing changed emits nothing
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "url": "https://invoices.acme.example.com" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the webhook receiver receives no delivery of "platform.customer_module.updated"

  @operation:updateCustomerModule:422
  Scenario: A URL that is not https is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "url": "http://invoices.acme.example.com" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

  @operation:updateCustomerModule:400
  Scenario: A text that is no URL is a bad request
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "url": "invoices" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:updateCustomerModule:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateCustomerModule:428
  Scenario: A change without If-Match is refused
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateCustomerModule:404
  Scenario: An unknown module is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "01900000-000f-7756-8e6b-6e6f776e0000", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateCustomerModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "status": "disabled" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:updateCustomerModule:401
  Scenario: Without a session nobody changes it
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "status": "disabled" } } }
      """
    When I send PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateCustomerModule:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "id": "{module}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
