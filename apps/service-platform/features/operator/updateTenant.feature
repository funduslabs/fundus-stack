Feature: Rename, suspend or reactivate a tenant
  `PATCH /tenants/{id}` lets operators change a tenant's `name` and
  `status` with the current `ETag` in `If-Match`; `defaultLocale` and
  `settings` stay with the tenant's admins. A suspended tenant's origin
  answers `404` to everything until an operator reactivates it.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "etag"

  Scenario: An operator renames a tenant
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.tenant.updated"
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
    And the webhook receiver receives a delivery of "platform.tenant.updated" whose "/data/changed/0" is "name"

  Scenario: A suspended tenant serves nothing until it is reactivated
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.tenant.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "suspended"
    And I remember the response header "ETag" as "suspendedEtag"
    And the webhook receiver receives a delivery of "platform.tenant.updated" whose "/data/status" is "suspended"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 404
    Given the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "active" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200

  Scenario: Sending the current values changes nothing
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "acme", "status": "active" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response header "ETag" is "{etag}"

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
      | { "settings": { "security": { "mfaRequired": true } } } | /data/attributes/settings      |

  Scenario: Another id in the document is unprocessable
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "01900000-0001-76f7-8468-657200000000", "attributes": { "name": "Other" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 422
    And the error source pointer is "/data/id"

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

  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Late" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 412
    And the response matches the documented schema

  Scenario: Without If-Match the change is refused
    Given the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Blind" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 428
    And the response matches the documented schema

  Scenario: Tenant origins do not serve operator operations
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Inside" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/tenants/{acme.id}" to tenant "acme"
    Then the response status is 404

  Scenario: Changing a tenant needs an operator session
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Nope" } } }
      """
    When I send PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 401
    And the response matches the documented schema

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
