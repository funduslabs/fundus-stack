@replica
Feature: The service for demos creates a demo to fill
  `POST /demo-tenants` creates a tenant with the demo mark, never another
  one, for the one service that `platform.demos.service` names. It answers only
  at the internal address of the platform. The demo starts in the phase
  `filling` with an invented owner, who is active without any mail, and with
  the products of `platform.demos.products`. `GET /demo-tenants` lists demos
  and nothing else.

  Background:
    Given the platform has a service for demos

  @operation:createDemoTenant:201 @operation:getDemoTenant:200 @operation:listDemoTenants:200 @operation:listDemoTenants:400
  Scenario: A demo has the mark, an invented owner and its products, and the same request twice gives one demo
    Given a tenant "customer"
    And the request header "Idempotency-Key" is "acme-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "acme-{scenario}", "defaultLocale": "de", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "Ida.{scenario}@example.com", "displayName": "Ida Invented" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 201
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/host" is "acme-{scenario}.platform.test:{servicePort}"
    And the response value "/data/attributes/phase" is "filling"
    And the response value "/data/attributes/expiresAt" is "2099-01-01T00:00:00.000Z"
    And the response value "/data/relationships/exampleOwner/data/type" is "users"
    And the response does not contain "example.com"
    And I remember the response value "/data/id" as "acme.id"
    And no mail was sent to "ida.{scenario}@example.com"
    Given the request header "Idempotency-Key" is "acme-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "acme-{scenario}", "defaultLocale": "de", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "Ida.{scenario}@example.com", "displayName": "Ida Invented" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 201
    And the response value "/data/id" is "{acme.id}"
    When the service for demos sends GET "/api/platform/v1/demo-tenants?filter[slug]=acme-{scenario},{customer.slug}&filter[status]=active"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/0/id" is "{acme.id}"
    And the response has no value "/data/1"
    When the service for demos sends GET "/api/platform/v1/demo-tenants?page[size]=200"
    Then the response status is 200
    And the response does not contain "{customer.id}"
    When the service for demos sends GET "/api/platform/v1/demo-tenants?page[after]=nonsense"
    Then the response status is 400
    And the response matches the documented schema
    When the service for demos sends GET "/api/platform/v1/demo-tenants/{acme.id}"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"

  @event:platform.tenant.created
  Scenario: The history learns who created the demo, and the demo has the products of the configuration
    Given the service for demos created the demo "acme" with the invented owner "ida"
    Then the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.created" whose "/tenantId" is "{acme.id}"
    And the internal subscriber delivery value "/actor/type" is "service_account"
    And the internal subscriber delivery value "/actor/id" is "demo"
    And the internal subscriber delivery value "/data/isDemo" is "true"
    And the internal subscriber "wiki" receives a signed delivery of "platform.product.enabled" whose "/data/productId" is "notes"
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response value "/data/attributes/isEnabled" is "true"
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response value "/data/attributes/isEnabled" is "false"

  @operation:createDemoTenant:400 @operation:createDemoTenant:409 @operation:createDemoTenant:422
  Scenario: A demo needs a key, a free slug, an end in the future and an owner nobody knows
    Given a tenant "customer"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "acme-{scenario}", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "ida@example.com", "displayName": "Ida" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 400
    And the response matches the documented schema
    And the error source header is "idempotency-key"
    Given the request header "Idempotency-Key" is "taken-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "{customer.slug}", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "ida@example.com", "displayName": "Ida" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 409
    And the response matches the documented schema
    And the response is the error "slug_taken"
    Given the request header "Idempotency-Key" is "reserved-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "www", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "ida@example.com", "displayName": "Ida" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 409
    And the response is the error "host_reserved"
    Given the request header "Idempotency-Key" is "past-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "acme-{scenario}", "expiresAt": "2020-01-01T00:00:00.000Z", "exampleOwner": { "email": "ida@example.com", "displayName": "Ida" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 422
    And the response matches the documented schema
    And the error source pointer is "/data/attributes/expiresAt"
    Given the request header "Idempotency-Key" is "real-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "acme-{scenario}", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "ida@example.com.mail.test", "displayName": "Ida" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 422
    And the error source pointer is "/data/attributes/exampleOwner/email"
    When the service for demos sends GET "/api/platform/v1/demo-tenants?filter[slug]=acme-{scenario},{customer.slug}"
    Then the response has no value "/data/0"
