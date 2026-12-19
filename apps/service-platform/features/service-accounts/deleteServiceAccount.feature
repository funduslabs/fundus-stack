Feature: Delete a service account
  Admins with `platform.manage_service_accounts` delete a service account
  with the current `ETag` in `If-Match`. Its roles, permissions and team
  memberships go with it, and its secrets, keys and access tokens stop working at once.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @operation:deleteServiceAccount:204
  Scenario: A customer service loses the deleted account that delivered its events
    Given "alice" registered the customer service "x-invoices" in "acme" for the service account "robot"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.customer_service.updated"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.customer_service.updated" whose "/data/customerServiceId" is "{x-invoices.id}"
    And the delivery value "/data/changed" is "[\"serviceAccount\"]"
    When "alice" sends GET "/api/platform/v1/organization/customer-services/{x-invoices.id}" to tenant "acme"
    Then the response value "/data/relationships/serviceAccount/data" is "null"
    And the organization "acme" lists no relationship "tenant:{acme.id}#event_publisher@service_account:{robot.id}"

  @operation:deleteServiceAccount:204
  @event:platform.service_account.deleted
  Scenario: An owner deletes a service account and its credentials are revoked
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account.deleted,platform.service_account_credential.revoked,platform.team.member_removed"
    And "alice" created the team "bots" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "service-accounts", "id": "{robot.id}" } ] }
      """
    And "alice" sends POST "/api/platform/v1/organization/teams/{bots.id}/relationships/members" to tenant "acme"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.service_account.deleted" whose "/data/serviceAccountId" is "{robot.id}"
    And the webhook receiver receives a delivery of "platform.service_account_credential.revoked" whose "/data/credentialId" is "{robot.credentialId}"
    And the delivery value "/data/reason" is "service_account_deleted"
    And the webhook receiver receives a delivery of "platform.team.member_removed" whose "/data/memberId" is "{robot.id}"
    And the organization "acme" lists no relationship "tenant:{acme.id}#member@service_account:{robot.id}"
    And the organization "acme" lists no relationship "tenant:{acme.id}#assigned_platform_view_directory@service_account:{robot.id}"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 404
    When "alice" sends GET "/api/platform/v1/organization/teams/{bots.id}/relationships/members" to tenant "acme"
    Then the response lists 0 resources

  @operation:deleteServiceAccount:412
  Scenario: A deletion with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteServiceAccount:428
  Scenario: A deletion without If-Match needs a precondition
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 428
    And the response matches the documented schema

  @operation:deleteServiceAccount:403
  Scenario: A member without the permission is refused
    Given the request header "If-Match" is "{etag}"
    When "bob" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:deleteServiceAccount:401
  Scenario: Without a credential nothing is deleted
    Given the request header "If-Match" is "{etag}"
    When I send DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 401

  @operation:deleteServiceAccount:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 429
