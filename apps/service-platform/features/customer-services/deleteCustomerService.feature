Feature: Delete a customer service
  Admins with `platform.manage_services` remove a customer service with the
  ETag they last read and `platform.customer_service.deleted` is emitted.
  Its slug can be registered again afterwards.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.customer_service.deleted"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "service"
    And I remember the response header "ETag" as "etag"

  @operation:deleteCustomerService:204
  @event:platform.customer_service.deleted
  Scenario: An owner removes a customer service and registers the slug again
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 204
    And the response has no body
    And the webhook receiver receives a delivery of "platform.customer_service.deleted" whose "/data/customerServiceId" is "{service}"
    And the delivery value "/data/slug" is "x-invoices"
    When "alice" sends GET "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 404
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 201

  @operation:deleteCustomerService:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteCustomerService:428
  Scenario: Deleting without If-Match is refused
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:deleteCustomerService:404
  Scenario: An unknown service is not found
    Given the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:deleteCustomerService:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:deleteCustomerService:401
  Scenario: Without a session nobody deletes it
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:deleteCustomerService:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
