Feature: Rename, suspend or reactivate a tenant
  `PATCH /tenants/{id}` lets operators change a tenant's `name` and
  `status` with the current `ETag` in `If-Match`; `defaultLocale` and
  `settings` stay with the tenant's admins. A suspended tenant's address
  answers `403` to everything until an operator reactivates it. The event
  `platform.tenant.updated` is about the work of an operator, so only the
  internal subscribers receive it, also while the tenant is suspended.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "etag"

  @operation:updateTenant:200
  @event:platform.tenant.updated
  Scenario: An operator renames a tenant
    Given "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Acme Corporation" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/attributes/name" is "Acme Corporation"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/changed/0" is "name"
    And the internal subscriber delivery value "/tenantId" is "{acme.id}"
    And the webhook receiver receives no delivery of "platform.tenant.updated"

  @operation:getOrganization:403 @operation:updateTenant:200
  Scenario: A suspended tenant serves nothing, the internal subscribers learn of it at once, and its sessions are gone
    Given "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "suspended"
    And I remember the response header "ETag" as "suspendedEtag"
    And the outbox of tenant "acme" holds 1 "platform.tenant.updated" event by the operator "{olga.email}" with a time
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/status" is "suspended"
    Given the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "active" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/status" is "active"
    And the webhook receiver receives no delivery of "platform.tenant.updated"
    And the outbox of tenant "acme" holds 2 "platform.tenant.updated" events by the operator "{olga.email}" with a time
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 401

  @operation:updateTenant:409
  Scenario: A tenant that is still being set up is neither suspended nor reactivated
    Given the setup of the tenant "acme" did not finish
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "settingUpEtag"
    And the request header "If-Match" is "{settingUpEtag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/status"
    And the response matches the documented schema

  @operation:updateTenant:200
  Scenario: Sending the current values changes nothing
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "acme", "status": "active" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response header "ETag" is "{etag}"

  @operation:updateTenant:422
  Scenario Outline: Settings and language stay with the tenant's admins
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": <attributes> } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | attributes                                           | pointer                       |
      | { "defaultLocale": "de" }                            | /data/attributes/defaultLocale |
      | { "settings": { "security": { "isMfaRequired": true } } } | /data/attributes/settings      |

  @operation:updateTenant:422
  Scenario: Another id in the document is unprocessable
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "01900000-0001-76f7-8468-657200000000", "attributes": { "name": "Other" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 422
    And the error source pointer is "/data/id"

  @operation:updateTenant:404
  Scenario: An unknown tenant is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "01900000-0001-7756-8e6b-6e6f776e0000", "attributes": { "name": "Nobody" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/01900000-0001-7756-8e6b-6e6f776e0000"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:updateTenant:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Late" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 412
    And the response matches the documented schema

  @operation:updateTenant:428
  Scenario: Without If-Match the change is refused
    Given the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Blind" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 428
    And the response matches the documented schema

  @operation:updateTenant:404
  Scenario: Tenant origins do not serve operator operations
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Inside" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/tenants/{acme.id}" to tenant "acme"
    Then the response status is 404

  @operation:updateTenant:401
  Scenario: Changing a tenant needs an operator session
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Nope" } } }
      """
    When I send PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 401
    And the response matches the documented schema

  @operation:updateTenant:403
  Scenario: Changing a tenant needs the permission operator
    Given "otto" is signed in as an operator who does not hold the permission operator
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Nope" } } }
      """
    When "otto" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateTenant:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Nope" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 429
    And the response matches the documented schema
