Feature: Delete a customer module
  Admins with `platform.manage_modules` remove a customer module with the
  ETag they last read and `platform.customer_module.deleted` is emitted.
  Its slug can be registered again afterwards.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.customer_module.deleted"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And I remember the response value "/data/id" as "module"
    And I remember the response header "ETag" as "etag"

  @operation:deleteCustomerModule:204
  @event:platform.customer_module.deleted
  Scenario: An owner removes a customer module and registers the slug again
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.customer_module.deleted" whose "/data/customerModuleId" is "{module}"
    And the delivery value "/data/slug" is "x-invoices"
    When "alice" sends GET "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 404
    Given the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "name": "Invoices" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    Then the response status is 201

  @operation:deleteCustomerModule:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteCustomerModule:428
  Scenario: Deleting without If-Match is refused
    When "alice" sends DELETE "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteCustomerModule:404
  Scenario: An unknown module is not found
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-modules/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteCustomerModule:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:deleteCustomerModule:401
  Scenario: Without a session nobody deletes it
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteCustomerModule:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-modules/{module}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
