@replica
Feature: Services call the platform at its internal address
  Services of the installation call each other at their address inside the
  installation, never through the public address of a tenant
  (Tenancy › Addressing (5)). There the platform lets in only peers with a
  client certificate of the internal authority and takes the tenant from the
  verified JWT, never from `Host`: the JWT's `iss` must be the issuer of the
  tenant its `tenantId` names. Anything but such a JWT is `401`, and an
  operation of the authorisation server finds nobody there. The token endpoint answers
  there too and takes the tenant from the request.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the platform also answers at its internal address over mutual TLS

  Scenario: The service's own JWT names the tenant
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 200
    And the access token claim "sub" is "notes"
    And the access token claim "tenantId" is "{acme.id}"
    And the access token claim "iss" is "http://{acme.host}/"
    And I remember the response value "/access_token" as "credential"
    Given the request header "Authorization" is "Bearer {credential}"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" } ] } } }
      """
    When a service sends POST "/api/platform/v1/authz/subject-evaluations" to the internal address
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "true"

  Scenario: An exchanged JWT acts for its caller in the caller's tenant
    Given "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "received"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={received}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 200
    And the access token claim "sub" is "{alice.id}"
    And the access token claim "act" is "{\"sub\":\"notes\"}"
    And the access token claim "iss" is "http://{acme.host}/"
    And I remember the response value "/access_token" as "exchanged"
    Given the request header "Authorization" is "Bearer {exchanged}"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 200
    And the response value "/data/id" is "{acme.id}"

  Scenario: Host names no tenant there: the JWT does
    Given an organization "globex" with the owner "gary"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "credential"
    Given the request header "Authorization" is "Bearer {credential}"
    And the request header "Host" is "{globex.host}"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"

  Scenario Outline: Nothing but a platform JWT of a tenant counts there (<case>)
    Given the request header "Authorization" is "<authorization>"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 401

    Examples:
      | case                     | authorization                                                                                    |
      | no credential            |                                                                                                  |
      | a JWT without a tenantId | Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6ImF0K2p3dCJ9.eyJzdWIiOiJvbGdhIiwiYXVkIjoicGxhdGZvcm0ifQ.c2ln |
      | an opaque token          | Bearer fcat_not-a-jwt                                                                            |

  Scenario: An operation of the authorisation server finds nobody there
    When a service sends GET "/api/platform/v1/auth/sessions/current" to the internal address
    Then the response status is 401

  @operation:listTenants:403 @operation:createTenant:403 @operation:getTenant:403 @operation:updateTenant:403 @operation:resendOwnerInvitationTenant:403 @operation:resetOwnerAccessTenant:403 @operation:listTenantProducts:403 @operation:getTenantProduct:403 @operation:updateTenantProduct:403 @operation:listTenantProductDeletions:403
  Scenario: A service holds no permission operator, so the operations for operators refuse its JWT
    The platform checks the permission of every request, also of one that did
    not come through the gateway (policy § 9.8 (7)): the JWT of a service is
    valid at the internal address, but only an operator holds `operator`.
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 200
    And I remember the response value "/access_token" as "credential"
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends GET "/api/platform/v1/tenants" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends GET "/api/platform/v1/tenant-product-deletions" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends POST "/api/platform/v1/tenants" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends GET "/api/platform/v1/tenants/{acme.id}" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends PATCH "/api/platform/v1/tenants/{acme.id}" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends POST "/api/platform/v1/tenants/{acme.id}/resend-owner-invitation" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends GET "/api/platform/v1/tenants/{acme.id}/products" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends GET "/api/platform/v1/tenants/{acme.id}/products/notes" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {credential}"
    When a service sends PATCH "/api/platform/v1/tenants/{acme.id}/products/notes" to the internal address
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
