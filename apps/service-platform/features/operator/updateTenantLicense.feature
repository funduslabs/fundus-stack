Feature: Change, suspend or lift the suspension of a tenant's license
  `PATCH /tenants/{id}/licenses/{licenseId}` lets operators suspend a
  license (access ends until they lift it with `active`, or `trial` while
  the trial runs), change its plan, dates and limits, convert, cancel or
  renew it, with the current `ETag` in `If-Match`.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has a trial license for "notes"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    And I remember the response header "ETag" as "etag"

  Scenario: A suspended license refuses access until the operator lifts it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.suspended,license.unsuspended"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "suspended" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 200
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response value "/data/attributes/status" is "suspended"
    And I remember the response header "ETag" as "suspendedEtag"
    And the webhook receiver receives a delivery of "license.suspended" whose "/data/licenseId" is "{notes.license}"
    And SpiceDB has no relationship "tenant:{acme.id}#licensed_notes@product:notes"
    When "bob" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 403
    And the response is the error "product_not_licensed"
    Given the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "active" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the webhook receiver receives a delivery of "license.unsuspended" whose "/data/licenseId" is "{notes.license}"
    And SpiceDB has the relationship "tenant:{acme.id}#licensed_notes@product:notes"
    When "bob" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 200

  Scenario: A suspended trial goes back to trial while it runs
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "suspended" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    And I remember the response header "ETag" as "suspendedEtag"
    And the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "trial" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "trial"

  Scenario: Only a suspension goes back to trial
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "active" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    And I remember the response header "ETag" as "activeEtag"
    And the request header "If-Match" is "{activeEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "trial" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/status"
    And the response matches the documented schema

  Scenario: An operator changes plan, trial end and limits
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.plan_changed,license.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise", "trialEndsAt": "2099-01-01T00:00:00Z", "limits": { "seats": 9 } } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 200
    And the response value "/data/attributes/plan" is "enterprise"
    And the response value "/data/attributes/trialEndsAt" is "2099-01-01T00:00:00.000Z"
    And the response value "/data/attributes/limits/seats" is "9"
    And the webhook receiver receives a delivery of "license.plan_changed" whose "/data/previousPlan" is "team"
    And the webhook receiver receives a delivery of "license.updated" whose "/data/changed/1" is "limits"

  Scenario: An operator cancels a license at once and renews it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.cancelled,license.expired,license.activated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "active" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    And I remember the response header "ETag" as "activeEtag"
    And the request header "If-Match" is "{activeEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "cancelled" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "expired"
    And I remember the response header "ETag" as "expiredEtag"
    And the webhook receiver receives a delivery of "license.expired" whose "/data/licenseId" is "{notes.license}"
    And SpiceDB has no relationship "tenant:{acme.id}#licensed_notes@product:notes"
    Given the request header "If-Match" is "{expiredEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "active" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the webhook receiver receives a delivery of "license.activated" whose "/data/renewed" is "true"
    And SpiceDB has the relationship "tenant:{acme.id}#licensed_notes@product:notes"

  Scenario Outline: Unknown plans, hand-set statuses and past dates are unprocessable
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": <attributes> } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | attributes                             | pointer                 |
      | { "plan": "gold" }                     | /data/attributes/plan   |
      | { "status": "pending" }                | /data/attributes/status |
      | { "endsAt": "2000-01-01T00:00:00Z" }   | /data/attributes/endsAt |

  Scenario: An unknown license is not found
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "lic_unknown", "attributes": { "plan": "enterprise" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/lic_unknown"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 412
    And the response matches the documented schema

  Scenario: Without If-Match the change is refused
    Given the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 428
    And the response matches the documented schema

  Scenario: Tenant origins do not serve operator operations
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "suspended" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}" to tenant "acme"
    Then the response status is 404

  Scenario: Changing a tenant's license needs an operator session
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "suspended" } } }
      """
    When I send PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 401
    And the response matches the documented schema

  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "suspended" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    Then the response status is 429
    And the response matches the documented schema
