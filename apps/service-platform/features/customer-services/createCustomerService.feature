Feature: Register a customer service
  Admins with `platform.manage_services` (owners for now) register a service
  their organization runs itself: a slug that starts with `x-` and is unique
  in the organization, the `https` URL of the service, the certificate
  authority of its server certificate and a name (the slug when left out).
  A URL whose host is a loopback, link-local or metadata address is refused,
  as for webhook endpoints. The service belongs to the
  organization alone; two organizations may use the same slug.

  Background:
    Given an organization "acme" with the owner "alice"

  @smoke @operation:createCustomerService:201
  @event:platform.customer_service.created
  Scenario: An owner registers a customer service and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.customer_service.*"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 201
    And the response value "/data/type" is "customer-services"
    And the response value "/data/attributes/slug" is "x-invoices"
    And the response value "/data/attributes/name" is "x-invoices"
    And the response value "/data/attributes/url" is "https://invoices.acme.example.com"
    And the response value "/data/attributes/status" is "active"
    And the response has the value "/data/attributes/certificateAuthority"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "service"
    And the webhook receiver receives a delivery of "platform.customer_service.created"
    And the delivery value "/data/customerServiceId" is "{service}"
    And the delivery value "/data/slug" is "x-invoices"

  @operation:createCustomerService:201
  Scenario: A service is registered with the service account that delivers its events
    Given the organization "acme" has the service account "invoices"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://x-invoices.example.com", "certificateAuthority": "{customerAuthority}" }, "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{invoices.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 201
    And the response value "/data/relationships/serviceAccount/data/type" is "service-accounts"
    And the response value "/data/relationships/serviceAccount/data/id" is "{invoices.id}"
    And the response matches the documented schema
    And the organization "acme" lists the relationship "tenant:{acme.id}#event_publisher@service_account:{invoices.id}"

  @operation:createCustomerService:201 @operation:createCustomerService:409
  Scenario: A service account that is another customer service's is a conflict
    Given the organization "acme" has the service account "invoices"
    And "alice" registered the customer service "x-invoices" in "acme" for the service account "invoices"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-expenses", "url": "https://x-expenses.example.com", "certificateAuthority": "{customerAuthority}" }, "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{invoices.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/relationships/serviceAccount"
    And the response matches the documented schema

  @operation:createCustomerService:422
  Scenario: An account the organization does not have is refused
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://x-invoices.example.com", "certificateAuthority": "{customerAuthority}" }, "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "01900000-0004-7756-8e6b-6e6f776e0000" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/relationships/serviceAccount"
    And the response matches the documented schema

  @operation:createCustomerService:422
  Scenario: The service account of another organization is refused
    Given an organization "globex" with the owner "gary"
    And the organization "globex" has the service account "theirs"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://x-invoices.example.com", "certificateAuthority": "{customerAuthority}" }, "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{theirs.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the organization "acme" lists no relationship "tenant:{acme.id}#event_publisher@service_account:{theirs.id}"

  @operation:createCustomerService:403
  Scenario: Naming a service account needs the permission to manage service accounts
    Given the organization "acme" has the service account "invoices"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "platform.manage_services" to "bob" in "acme"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://x-invoices.example.com", "certificateAuthority": "{customerAuthority}" }, "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{invoices.id}" } } } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:createCustomerService:201
  Scenario: A service can be registered switched off, with a path and a bundle of authorities
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-ap", "url": "https://acme.example.com:8443/finance", "certificateAuthority": "{customerAuthority}{otherCustomerAuthority}", "status": "disabled" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/status" is "disabled"

  @operation:createCustomerService:201
  Scenario: The same slug in two organizations is allowed
    Given an organization "globex" with the owner "gary"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "acmeService"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.globex.example.com", "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "gary" sends POST "/api/platform/v1/organization/customer-services" to tenant "globex"
    Then the response status is 201
    And the response value "/data/attributes/url" is "https://invoices.globex.example.com"
    And I remember the response value "/data/id" as "globexService"
    When "alice" sends GET "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response lists the resources "{acmeService}" in this order
    When "gary" sends GET "/api/platform/v1/organization/customer-services" to tenant "globex"
    Then the response lists the resources "{globexService}" in this order

  @operation:createCustomerService:201 @operation:createCustomerService:409
  Scenario: A slug the organization has is a conflict
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://other.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 409
    And the response is the error "customer_service_slug_taken"
    And the error source pointer is "/data/attributes/slug"
    And the response matches the documented schema

  @operation:createCustomerService:400
  Scenario Outline: A slug that does not start with x- or is no name is refused
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "<slug>", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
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

  @operation:createCustomerService:422
  Scenario Outline: A URL that cannot be used is refused
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "<url>", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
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
      | https://[::ffff:127.0.0.1]/               |
      | https://2130706433/                       |
      | https://0.0.0.0/                          |
      | https://169.254.169.254/                  |
      | https://100.100.100.200/                  |

  @operation:createCustomerService:201
  Scenario: A private address passes, for the gateway decides what it reaches
    The platform refuses only what no installation reaches, as for webhook
    endpoints. The networks of the installation and the blocked networks are
    known to the gateway alone, which refuses them when it connects
    (`customerServiceProxy.feature`).

    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "name": "Invoices", "url": "https://10.20.30.40:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/name" is "Invoices"
    And the response matches the documented schema

  @operation:createCustomerService:400
  Scenario: A text that is no URL is a bad request
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "invoices", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/url"

  @operation:createCustomerService:422
  Scenario Outline: A certificate authority that cannot be used is refused
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "<pem>" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/certificateAuthority"

    Examples:
      | pem                                                                                 |
      | not a certificate                                                                   |
      | -----BEGIN CERTIFICATE-----\\nAAAA\\n-----END CERTIFICATE-----                      |
      | {customerAuthority} and some more                                                   |
      | {customerServerCertificate}                                                         |

  @operation:createCustomerService:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createCustomerService:201 @operation:createCustomerService:409
  Scenario: A retry while the first request still runs is a conflict
    Given SpiceDB stops answering
    And the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" starts sending POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And 300 milliseconds pass
    Given the request header "Idempotency-Key" is "running-{scenario}"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 409
    And the response is the error "idempotency_key_in_use"
    When SpiceDB answers again
    Then the request I started answers 201

  @operation:createCustomerService:401
  Scenario: Without a session nobody registers a service
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When I send POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:createCustomerService:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-invoices", "url": "https://invoices.acme.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
