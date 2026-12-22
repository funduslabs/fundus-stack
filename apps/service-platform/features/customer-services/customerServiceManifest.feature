@replica
Feature: The manifest of a customer service
  A customer service offers its manifest at `/.well-known/fundus-manifest`
  below its URL. The platform reads it through the way out of the gateway,
  with the client certificate of the organization and trusting the
  authority the service is registered with: right after the registration
  or a change of URL or authority, then regularly. The manifest must name
  the registered slug and may declare permissions and notifications but no
  SpiceDB schema. Its permissions belong to the organization alone: they
  appear in its role management, and its owners hold them. The service
  shows the state of the last reading (`pending`, `valid`, `invalid`,
  `unreachable`) and why it failed. A service that never had a valid
  manifest stays off; when a valid one can no longer be read, or a newer
  one is invalid, the last valid one stays in use.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And a customer server that trusts only the client certificates of "acme"
    And the platform and its gateway connect over mutual TLS

  @operation:getCustomerService:200 @operation:listPermissions:200 @operation:createRole:201 @operation:createRole:422
  Scenario: A valid manifest is read, and its permissions are the organization's alone
    Given the customer server serves a manifest of "x-orders" that declares the permissions "approve,export"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And the response value "/data/attributes/manifestState" is "pending"
    And I remember the response value "/data/id" as "orders"
    When "alice" waits until the manifest of the customer service "{orders}" in "acme" is "valid"
    Then the response value "/data/attributes/manifestReason" is "null"
    And the response value "/data/attributes/manifestFetchedAt" matches "^\d{4}-\d{2}-\d{2}T"
    And the response matches the documented schema
    And the customer server was asked for its manifest with the client certificate of "acme" and no credential
    When "alice" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-orders" to tenant "acme"
    Then the response lists the resources "x-orders.approve,x-orders.export" in this order
    And the response value "/data/0/attributes/name" is "Permission approve"
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Order clerks" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "x-orders.approve" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 201
    Given the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "gary" sends POST "/api/platform/v1/organization/customer-services" to tenant "globex"
    And I remember the response value "/data/id" as "globexOrders"
    And "gary" waits until the manifest of the customer service "{globexOrders}" in "globex" is "unreachable"
    When "gary" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-orders" to tenant "globex"
    Then the response lists 0 resources
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Order clerks" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "x-orders.approve" } ] } } } }
      """
    When "gary" sends POST "/api/platform/v1/organization/roles" to tenant "globex"
    Then the response status is 422
    And the response is the error "validation_failed"

  @operation:getCustomerService:200
  Scenario: An invalid manifest leaves the service off, with the reason
    Given the customer server serves the manifest:
      """
      { "slug": "x-orders", "name": { "en": "Orders", "de": "Aufträge" }, "requiredPlatformVersion": "{platformRange}", "permissions": [ { "name": "Approve Orders" } ] }
      """
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    When "alice" waits until the manifest of the customer service "{orders}" in "acme" is "invalid"
    Then the response value "/data/attributes/manifestReason" matches "^the manifest is invalid: "
    And the response value "/data/attributes/manifestFetchedAt" is "null"
    When "alice" sends GET "/api/x-orders/v1/orders" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the customer server received 0 requests

  @operation:getCustomerService:200
  Scenario: A manifest of another slug does not fit
    Given the customer server serves a manifest of "x-invoices" that declares the permissions "approve"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    When "alice" waits until the manifest of the customer service "{orders}" in "acme" is "invalid"
    Then the response value "/data/attributes/manifestReason" is "the manifest is of x-invoices"

  @operation:getCustomerService:200 @operation:listPermissions:200
  Scenario: A manifest with a SpiceDB schema is refused
    Given the customer server serves the manifest:
      """
      { "slug": "x-orders", "name": { "en": "Orders", "de": "Aufträge" }, "requiredPlatformVersion": "{platformRange}", "permissions": [ { "name": "approve", "title": { "en": "Approve", "de": "Freigeben" }, "description": { "en": "Approves orders.", "de": "Gibt Aufträge frei." } } ], "schema": "definition x-orders/order {}" }
      """
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    When "alice" waits until the manifest of the customer service "{orders}" in "acme" is "invalid"
    Then the response value "/data/attributes/manifestReason" is "a customer service declares no SpiceDB schema"
    When "alice" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-orders" to tenant "acme"
    Then the response lists 0 resources

  @operation:getCustomerService:200 @operation:listPermissions:200
  Scenario: A manifest that can no longer be read keeps the last valid one in use
    Given the customer server serves a manifest of "x-orders" that declares the permissions "approve"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And "alice" waits until the manifest of the customer service "{orders}" in "acme" is "valid"
    When the customer server serves no manifest
    And "alice" sends GET "/api/platform/v1/organization/customer-services/{orders}" to tenant "acme" until the response value "/data/attributes/manifestReason" is "the manifest answered 404"
    Then the response value "/data/attributes/manifestState" is "unreachable"
    And the response value "/data/attributes/manifestFetchedAt" matches "^\d{4}-\d{2}-\d{2}T"
    When "alice" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-orders" to tenant "acme"
    Then the response lists the resources "x-orders.approve" in this order
    When "alice" sends GET "/api/x-orders/v1/orders" to tenant "acme"
    Then the response status is 200
    And the customer server received "/v1/orders" with the client certificate of "acme" and a JWT for "x-orders"

  @operation:getRole:200
  Scenario: A permission a newer manifest no longer declares leaves the roles of the organization
    Given the customer server serves a manifest of "x-orders" that declares the permissions "approve,export"
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And "alice" waits until the manifest of the customer service "{orders}" in "acme" is "valid"
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Order clerks" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "x-orders.approve" }, { "type": "permissions", "id": "x-orders.export" } ] } } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    And I remember the response value "/data/id" as "role"
    When the customer server serves a manifest of "x-orders" that declares the permissions "approve"
    Then "alice" sends GET "/api/platform/v1/organization/roles/{role}" to tenant "acme" until the response value "/data/relationships/permissions/data" is '[{"type":"permissions","id":"x-orders.approve"}]'
    When "alice" sends GET "/api/platform/v1/organization/permissions?filter[namespace]=x-orders" to tenant "acme"
    Then the response lists the resources "x-orders.approve" in this order

  @operation:createSecretBinding:201 @operation:createSecretResolution:200
  Scenario: An admin binds a secret the manifest declares, and only the service account of the service gets it
    Given the organization "acme" has the service account "orders-bot"
    And "alice" signed in the service account "orders-bot" in "acme" with a new client secret
    And the organization "acme" has the service account "other-bot"
    And the customer server serves the manifest:
      """
      { "slug": "x-orders", "name": { "en": "Orders", "de": "Bestellungen" }, "requiredPlatformVersion": "{platformRange}", "secrets": [ { "name": "ERP_PASSWORD", "description": { "en": "Password of the ERP", "de": "Passwort des ERP" } } ] }
      """
    And the request body is:
      """
      { "data": { "type": "customer-services", "attributes": { "slug": "x-orders", "url": "{customerServerUrl}", "certificateAuthority": "{customerServerAuthority}" }, "relationships": { "serviceAccount": { "data": { "type": "service-accounts", "id": "{orders-bot.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-services" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And "alice" waits until the manifest of the customer service "{orders}" in "acme" is "valid"
    And the response value "/data/attributes/declaredSecrets/0/name" is "ERP_PASSWORD"
    And "alice" created the secret folder "/erp" in "acme"
    And "alice" stored the secret "PASSWORD" with the value "test-value" in the folder "/erp" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://erp/PASSWORD", "declaredName": "ERP_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "{orders-bot.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 201
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "declaredName": "ERP_PASSWORD" } ] } } }
      """
    When "orders-bot" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/secret/0/value" is "test-value"
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://erp/PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "{other-bot.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 422
    And the response is the error "grantee_unknown"
    Given the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/customer-services/{orders}" to tenant "acme"
    Then the response status is 204
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "declaredName": "ERP_PASSWORD" } ] } } }
      """
    When "orders-bot" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/error/code" is "secret_not_bound"
