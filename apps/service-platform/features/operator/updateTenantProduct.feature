Feature: Enable or disable a product of a tenant
  `PATCH /tenants/{tenantId}/products/{id}` lets operators enable or disable
  a product or enterprise extension for a tenant, with the current `ETag` in
  `If-Match`. Enabling queues its relationships in SpiceDB and tells the
  product; disabling removes them, so access ends at once, and tells the
  product. The data and the permissions stay, so enabling it again restores
  them.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/wiki"
    And I remember the response header "ETag" as "etag"

  @operation:updateTenantProduct:200
  Scenario: An operator enables a product
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response body contains:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true, "activeUsers": 1 } } }
      """
    And the organization "acme" lists the relationship "tenant:{acme.id}#enabled_wiki@product:wiki"
    And SpiceDB has the relationship "tenant:{acme.id}#member@service_account:wiki"
    And the internal subscriber "wiki" receives a signed delivery of "platform.product.enabled" whose "/data/productId" is "wiki"
    And the outbox of tenant "acme" holds 1 "platform.product.enabled" event by the operator "{olga.email}" with a time

  @operation:updateTenantProduct:200
  Scenario: An operator disables a product and access ends at once
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    And I remember the response header "ETag" as "notesEtag"
    And the request header "If-Match" is "{notesEtag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": false } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/isEnabled" is "false"
    And the response value "/data/attributes/activeUsers" is "null"
    And the organization "acme" lists no relationship "tenant:{acme.id}#enabled_notes@product:notes"
    And SpiceDB has no relationship "tenant:{acme.id}#member@service_account:notes"
    And the outbox of tenant "acme" holds 1 "platform.product.disabled" event by the operator "{olga.email}" with a time
    When "bob" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 404

  @operation:updateTenantProduct:200
  Scenario: A product that was disabled is told so
    Given the product "wiki" is enabled for the organization "acme"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/wiki"
    And I remember the response header "ETag" as "wikiEtag"
    And the request header "If-Match" is "{wikiEtag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": false } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 200
    And the internal subscriber "wiki" receives a signed delivery of "platform.product.disabled" whose "/data/productId" is "wiki"

  @operation:updateTenantProduct:200
  Scenario: Enabling a product again restores its permissions
    Given the product "notes" is enabled for the organization "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/notes"
    And I remember the response header "ETag" as "notesEtag"
    And the request header "If-Match" is "{notesEtag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": false } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/notes"
    And I remember the response header "ETag" as "disabledEtag"
    And the request header "If-Match" is "{disabledEtag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/notes"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "true"
    And the response value "/data/attributes/activeUsers" is "2"
    And the organization "acme" lists the relationship "tenant:{acme.id}#enabled_notes@product:notes"

  @operation:updateTenantProduct:200
  @event:platform.product.disabled
  Scenario: Sending the current value changes nothing and emits no event
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": false } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 200
    And the response header "ETag" is "{etag}"
    And the outbox of tenant "acme" holds no "platform.product.disabled" event
    And the outbox of tenant "acme" holds no "platform.product.enabled" event

  @operation:updateTenantProduct:422
  Scenario: Another product id in the document is rejected
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "notes", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 422
    And the error source pointer is "/data/id"
    And the response matches the documented schema

  @operation:updateTenantProduct:404
  Scenario: An unknown product is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "nonesuch", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/nonesuch"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateTenantProduct:404
  Scenario: An unknown tenant is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/01900000-0001-7756-8e6b-6e6f776e0000/products/wiki"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:updateTenantProduct:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 412
    And the response matches the documented schema

  @operation:updateTenantProduct:428
  Scenario: Without If-Match the change is refused
    Given the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 428
    And the response matches the documented schema

  @operation:updateTenantProduct:404
  Scenario: Tenant origins do not serve operator operations
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When "alice" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki" to tenant "acme"
    Then the response status is 404

  @operation:updateTenantProduct:401
  Scenario: Changing the products of a tenant needs an operator session
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When I send PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 401
    And the response matches the documented schema

  @operation:updateTenantProduct:403
  Scenario: Changing the products of a tenant needs the permission operator
    Given "otto" is signed in as an operator who does not hold the permission operator
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When "otto" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateTenantProduct:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": true } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 429
    And the response matches the documented schema
