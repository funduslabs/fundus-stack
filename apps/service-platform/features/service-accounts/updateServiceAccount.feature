Feature: Update a service account
  Admins with `platform.manage_service_accounts` rename, suspend and
  reactivate service accounts with the current `ETag` in `If-Match`. A
  suspended or expired account's tokens stop working at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @operation:updateServiceAccount:200
  @event:platform.service_account.updated
  Scenario: An owner renames a service account
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "name": "robot-2", "description": "Nightly jobs" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "robot-2"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.service_account.updated" whose "/data/serviceAccountId" is "{robot.id}"
    And the delivery value "/data/changed" is "[\"name\",\"description\"]"

  @operation:updateServiceAccount:200
  @event:platform.service_account.reactivated
  Scenario: A suspended service account is refused until it is reactivated
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account.suspended,platform.service_account_credential.revoked,platform.service_account.reactivated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "suspended" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "suspended"
    And I remember the response header "ETag" as "suspendedEtag"
    And the webhook receiver receives a delivery of "platform.service_account.suspended" whose "/data/serviceAccountId" is "{robot.id}"
    And the webhook receiver receives a delivery of "platform.service_account_credential.revoked" whose "/data/credentialId" is "{robot.credentialId}"
    And the organization "acme" lists no relationship "tenant:{acme.id}#member@service_account:{robot.id}"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    Given the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "active" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.service_account.reactivated" whose "/data/serviceAccountId" is "{robot.id}"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    Given "alice" signed in the service account "robot" in "acme" with a new client secret
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200

  @operation:updateServiceAccount:200
  Scenario: An expired service account is shown suspended and refused
    Given I remember the time in 2 seconds as "soon"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "expiresAt": "{soon}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"
    When 3 seconds pass
    And "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response value "/data/attributes/status" is "suspended"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401

  @operation:updateServiceAccount:409
  Scenario: A name another service account has is refused
    Given the organization "acme" has the service account "other"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "name": "other" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "name_taken"
    And the response matches the documented schema

  @operation:updateServiceAccount:422
  Scenario: An expiry in the past is refused
    Given I remember the time in -60 seconds as "aMinuteAgo"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "expiresAt": "{aMinuteAgo}" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/expiresAt"
    And the response matches the documented schema

  @operation:updateServiceAccount:422
  Scenario: The document must name the service account of the path
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "01900000-0004-76f7-8468-657200000000", "attributes": { "name": "Wrong" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"

  @operation:updateServiceAccount:412
  Scenario: A change with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "name": "Late" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateServiceAccount:428
  Scenario: A change without If-Match needs a precondition
    Given the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "name": "Blind" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateServiceAccount:403
  Scenario: A member without the permission is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "suspended" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateServiceAccount:401
  Scenario: Without a credential nothing changes
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "name": "Anonymous" } } }
      """
    When I send PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 401

  @operation:updateServiceAccount:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "name": "Again" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 429
