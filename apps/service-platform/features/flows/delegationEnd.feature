Feature: Delegations end with their user or their service
  A delegation ends when its user is deactivated or deleted, and when the
  organization disables the product of its service, each with
  `platform.delegation.revoked` and the reason. The jwt-bearer grant refuses
  at once already, since SpiceDB requires both to be members of the
  organization; ending the delegation makes it permanent.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "wiki" is enabled for the organization "acme"
    And "bob" delegates to the service "wiki" for "platform" in "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.delegation.revoked"

  Scenario: A deactivated user's delegations end and stay ended
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.delegation.revoked" whose "/data/delegationId" is "{bob.delegation}"
    And the delivery value "/data/reason" is "user_deactivated"
    And the organization "acme" lists no relationship "delegation:{bob.delegation}#delegator@user:{bob.id}"

  @event:platform.delegation.revoked
  Scenario: A deleted user's delegations end
    When "alice" deleted the user "bob" in "acme"
    Then the webhook receiver receives a delivery of "platform.delegation.revoked" whose "/data/delegationId" is "{bob.delegation}"
    And the delivery value "/data/reason" is "user_deleted"

  Scenario: Disabling the product of the service ends the delegations to it
    Given "olga" is signed in as an operator
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/products/wiki"
    And I remember the response header "ETag" as "wikiEtag"
    And the request header "If-Match" is "{wikiEtag}"
    And the request body is:
      """
      { "data": { "type": "products", "id": "wiki", "attributes": { "isEnabled": false } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/products/wiki"
    Then the response status is 200
    And the webhook receiver receives a delivery of "platform.delegation.revoked" whose "/data/delegationId" is "{bob.delegation}"
    And the delivery value "/data/reason" is "product_disabled"
    And the organization "acme" lists no relationship "delegation:{bob.delegation}#delegate@service_account:wiki"
