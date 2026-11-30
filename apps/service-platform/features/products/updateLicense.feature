Feature: Change, convert, cancel or renew a license
  Owners (`platform.manage_licenses`) change a license with the current
  `ETag` in `If-Match`: change the plan, convert a trial, cancel (access
  ends at `endsAt`, the trial end for trials, or at once without one),
  withdraw a cancellation or renew an expired license. Dates, limits and
  suspension belong to operators. Assignments and product data stay when
  access ends.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" acquired "notes" in "acme"
    And "alice" sends GET "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "Content-Type" is "application/vnd.api+json"

  Scenario: An owner converts a trial and changes the plan
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.activated,license.plan_changed"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "active", "plan": "enterprise" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/plan" is "enterprise"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "license.plan_changed" whose "/data/previousPlan" is "team"
    And the webhook receiver receives a delivery of "license.activated" whose "/data/plan" is "enterprise"

  Scenario: A cancelled trial runs until its end and can be reactivated
    Given "alice" subscribed the webhook receiver of tenant "acme" to "license.cancelled,license.reactivated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "cancelled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "cancelled"
    And the response value "/data/attributes/endsAt" matches "^20"
    And the response value "/data/attributes/cancelledAt" matches "^20"
    And I remember the response header "ETag" as "cancelledEtag"
    And the webhook receiver receives a delivery of "license.cancelled" whose "/data/licenseId" is "{notes.license}"
    And SpiceDB has the relationship "tenant:{acme.id}#licensed_notes@product:notes"
    Given the request header "If-Match" is "{cancelledEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/endsAt" is "null"
    And the webhook receiver receives a delivery of "license.reactivated" whose "/data/licenseId" is "{notes.license}"

  Scenario: Cancelling without an end expires at once and renewing restores access
    Given "alice" acquired "wiki" in "acme"
    And "alice" gave the permission "wiki.use" to "bob" in "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "license.cancelled,license.expired,license.activated"
    And "alice" sends GET "/api/platform/v1/organization/licenses/{wiki.license}" to tenant "acme"
    And I remember the response header "ETag" as "wikiEtag"
    And the request header "If-Match" is "{wikiEtag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{wiki.license}", "attributes": { "status": "cancelled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{wiki.license}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "expired"
    And the response value "/data/attributes/expiredAt" matches "^20"
    And the response value "/data/attributes/dataRetainedUntil" matches "^20"
    And the response value "/data/attributes/usage/seats" is "0"
    And I remember the response header "ETag" as "expiredEtag"
    And the webhook receiver receives a delivery of "license.cancelled" whose "/data/licenseId" is "{wiki.license}"
    And the webhook receiver receives a delivery of "license.expired" whose "/data/licenseId" is "{wiki.license}"
    And SpiceDB has no relationship "tenant:{acme.id}#licensed_wiki@product:wiki"
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_wiki_use@user:{bob.id}"
    Given the request header "If-Match" is "{expiredEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{wiki.license}", "attributes": { "status": "cancelled" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{wiki.license}" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema
    Given the request header "If-Match" is "{expiredEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{wiki.license}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{wiki.license}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/dataRetainedUntil" is "null"
    And the response value "/data/attributes/usage/seats" is "2"
    And the webhook receiver receives a delivery of "license.activated" whose "/data/renewed" is "true"
    And SpiceDB has the relationship "tenant:{acme.id}#licensed_wiki@product:wiki"

  Scenario: A license an operator suspended is changed by operators only
    Given "olga" is signed in as an operator
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    And I remember the response header "ETag" as "operatorEtag"
    And the request header "If-Match" is "{operatorEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "status": "suspended" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{notes.license}"
    And "alice" sends GET "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    And I remember the response header "ETag" as "suspendedEtag"
    And the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 409
    And the response is the error "license_suspended"
    And the response matches the documented schema

  Scenario Outline: Dates, limits and suspension belong to operators
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": <attributes> } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | attributes                               | pointer                     |
      | { "trialEndsAt": "2030-01-01T00:00:00Z" } | /data/attributes/trialEndsAt |
      | { "status": "suspended" }                | /data/attributes/status      |

  Scenario Outline: An unknown plan or a status organizations do not set is unprocessable
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": <attributes> } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "<pointer>"
    And the response matches the documented schema

    Examples:
      | attributes              | pointer                 |
      | { "plan": "gold" }      | /data/attributes/plan   |
      | { "status": "pending" } | /data/attributes/status |
      | { "status": "trial" }   | /data/attributes/status |

  Scenario: Another id in the document is unprocessable
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "lic_other", "attributes": { "plan": "team" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"

  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 412
    And the response matches the documented schema

  Scenario: Without If-Match the change is refused
    Given the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 428
    And the response matches the documented schema

  Scenario: A member without manage_licenses cannot change a license
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  Scenario: Without a session nothing is changed
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When I send PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{notes.license}", "attributes": { "plan": "enterprise" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/licenses/{notes.license}" to tenant "acme"
    Then the response status is 429
