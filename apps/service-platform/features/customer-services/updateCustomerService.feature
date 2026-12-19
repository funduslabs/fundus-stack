Feature: Change, disable or enable a customer service
  Admins with `platform.manage_services` change the name, the URL and the
  certificate authority of a customer service, or switch it off and on, with the ETag they
  last read. Every change emits `platform.customer_service.updated`; the slug
  never changes.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.customer_service.updated"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "service"
    And I remember the response header "ETag" as "etag"

  @operation:updateCustomerService:200
  Scenario: An owner changes the name, the URL and the certificate authority
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "name": "Invoices", "url": "https://invoices.acme.example.org:8443", "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Invoices"
    And the response value "/data/attributes/url" is "https://invoices.acme.example.org:8443"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.customer_service.updated" whose "/data/customerServiceId" is "{service}"
    And the delivery value "/data/changed" is "[\"name\",\"url\",\"certificateAuthority\"]"

  @operation:updateCustomerService:200
  Scenario: The service account that delivers the events is replaced and removed
    Given the organization "acme" has the service account "first"
    And the organization "acme" has the service account "second"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{first.id}" } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/serviceAccount/data/id" is "{first.id}"
    And the response matches the documented schema
    And I remember the response header "ETag" as "firstEtag"
    And the organization "acme" lists the relationship "tenant:{acme.id}#event_publisher@service_account:{first.id}"
    And the webhook receiver receives a delivery of "platform.customer_service.updated" whose "/data/customerServiceId" is "{service}"
    And the delivery value "/data/changed" is "[\"serviceAccount\"]"
    Given the request header "If-Match" is "{firstEtag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{second.id}" } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/relationships/serviceAccount/data/id" is "{second.id}"
    And I remember the response header "ETag" as "secondEtag"
    And the organization "acme" lists the relationship "tenant:{acme.id}#event_publisher@service_account:{second.id}"
    And the organization "acme" lists no relationship "tenant:{acme.id}#event_publisher@service_account:{first.id}"
    Given the request header "If-Match" is "{secondEtag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "relationships": { "serviceAccount": { "data": null } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the organization "acme" lists no relationship "tenant:{acme.id}#event_publisher@service_account:{second.id}"

  @operation:updateCustomerService:409
  Scenario: The service account of another customer service is a conflict
    Given the organization "acme" has the service account "expenses"
    And "alice" registered the customer service "x-expenses" in "acme" for the service account "expenses"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{expenses.id}" } } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:updateCustomerService:200
  Scenario: A disabled service stays registered until it is enabled again
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "disabled"
    And I remember the response header "ETag" as "disabled"
    Given the request header "If-Match" is "{disabled}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"

  @operation:updateCustomerService:200
  Scenario: The slug is not changed
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "slug": "x-other", "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/slug" is "x-invoices"

  @operation:updateCustomerService:200
  @event:platform.customer_service.updated
  Scenario: Nothing changed emits nothing
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "url": "https://invoices.acme.example.com" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the webhook receiver receives no delivery of "platform.customer_service.updated"

  @operation:updateCustomerService:422
  Scenario Outline: A URL that cannot be used is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "url": "<url>" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/url"
    And the response matches the documented schema

    Examples:
      | url                              |
      | http://invoices.acme.example.com |
      | https://127.0.0.1:8443           |
      | https://169.254.169.254/         |

  @operation:updateCustomerService:422
  Scenario: A certificate authority that is none is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "certificateAuthority": "{customerServerCertificate}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/certificateAuthority"

  @operation:updateCustomerService:400
  Scenario: A text that is no URL is a bad request
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "url": "invoices" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:updateCustomerService:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateCustomerService:428
  Scenario: A change without If-Match is refused
    Given the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateCustomerService:404
  Scenario: An unknown service is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "01900000-000f-7756-8e6b-6e6f776e0000", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/01900000-000f-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateCustomerService:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "status": "disabled" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:updateCustomerService:401
  Scenario: Without a session nobody changes it
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "status": "disabled" } } }
      """
    When I send PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:updateCustomerService:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "id": "{service}", "attributes": { "status": "disabled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/customer-services/{service}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
