Feature: Stop a service from acting for you
  Revoking a delegation deletes it and its SpiceDB relationships before the
  answer, so the jwt-bearer grant refuses the service at once, and emits
  `platform.delegation.revoked`. Another user's delegation is not found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the product "wiki" is enabled for the organization "acme"

  @smoke @operation:deleteDelegation:204
  Scenario: A user revokes a delegation
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.delegation.revoked"
    When "alice" sends DELETE "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 204
    And the organization "acme" lists no relationship "delegation:{alice.delegation}#delegate@service_account:wiki"
    And the organization "acme" lists no relationship "delegation:{alice.delegation}#delegator@user:{alice.id}"
    And the webhook receiver receives a delivery of "platform.delegation.revoked" whose "/data/delegationId" is "{alice.delegation}"
    And the delivery value "/data/reason" is "revoked"

  @operation:deleteDelegation:404
  Scenario: Another user's delegation is not found
    Given "bob" delegates to the service "wiki" for "platform" in "acme"
    When "alice" sends DELETE "/api/platform/v1/auth/delegations/{bob.delegation}" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema
    And the organization "acme" lists the relationship "delegation:{bob.delegation}#delegator@user:{bob.id}"

  @operation:deleteDelegation:404
  Scenario: A delegation of another organization is not found
    Given an organization "globex" with the owner "gina"
    And the product "wiki" is enabled for the organization "globex"
    And "gina" delegates to the service "wiki" for "platform" in "globex"
    When "alice" sends DELETE "/api/platform/v1/auth/delegations/{gina.delegation}" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"
    And the organization "globex" lists the relationship "delegation:{gina.delegation}#delegator@user:{gina.id}"

  @operation:deleteDelegation:401
  Scenario: Without a session nothing is revoked
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    When I send DELETE "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 401

  @operation:deleteDelegation:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends DELETE "/api/platform/v1/auth/delegations/01900000-0001-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 429

  @operation:deleteDelegation:412
  Scenario: Revoking needs no If-Match, but a stale one is refused
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    Given the request header "If-Match" is "\"stale\""
    When "alice" sends DELETE "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:deleteDelegation:204
  Scenario: The current ETag is accepted
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    When "alice" sends GET "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    Then the response status is 204
