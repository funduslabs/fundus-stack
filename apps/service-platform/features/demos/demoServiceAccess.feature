@replica
Feature: Who is the service for demos
  The service that `platform.demos.service` names proves itself with one of
  its keys (`private_key_jwt`) at the internal address and gets a JWT for the
  installation (`resource` `urn:fundus:installation`), without a tenant, that
  only the operations for demos accept. The right to use them is the
  permission `manage_demos` in SpiceDB. Without the configuration there is no
  such service, and the operations do not exist.

  @operation:listDemoTenants:401 @operation:getDemoTenant:401 @operation:createDemoTenant:401 @operation:updateDemoTenant:401
  Scenario: Only its own JWT counts for the operations for demos, and it counts for nothing else
    Given the platform has a service for demos
    And an organization "customer" with the owner "alice"
    And the product "notes" is enabled for the organization "customer"
    When the service for demos asks for a JWT for "urn:fundus:installation" signed with the key "demo"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/expires_in" is "60"
    And the access token claim "sub" is "demo"
    And the access token claim "aud" is "platform"
    And the access token has no claim "tenantId"
    And the access token has no claim "act"
    And I remember the response value "/access_token" as "installation"
    Given the request header "Authorization" is "Bearer {installation}"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 401
    Given the request header "Authorization" is "Bearer {installation}"
    When a service sends GET "/api/platform/v1/tenants" to the internal address
    Then the response status is 401
    # The JWT of a product for a tenant.
    Given the product "notes" holds a credential for "customer"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{customer.id}
      """
    And a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    And I remember the response value "/access_token" as "product"
    Given the request header "Authorization" is "Bearer {product}"
    When a service sends GET "/api/platform/v1/demo-tenants" to the internal address
    Then the response status is 401
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {product}"
    When a service sends GET "/api/platform/v1/demo-tenants/{customer.id}" to the internal address
    Then the response status is 401
    And the response matches the documented schema
    Given the request header "Authorization" is "Bearer {product}"
    When a service sends PATCH "/api/platform/v1/demo-tenants/{customer.id}" to the internal address
    Then the response status is 401
    And the response matches the documented schema
    When a service sends POST "/api/platform/v1/demo-tenants" to the internal address
    Then the response status is 401
    And the response matches the documented schema
    # The JWT of an operator, which names no tenant either.
    Given "olga" is signed in as an operator
    And "olga" carries the gateway's JWT for the operator session
    And the request header "Authorization" is "Bearer {olga.jwt}"
    When a service sends GET "/api/platform/v1/demo-tenants" to the internal address
    Then the response status is 401

  Scenario: Without valid credentials each of its operations is 401 where it exists
    The steps of the contract feature `authentication`, which calls every other operation at its public address.
    Given the platform has a service for demos
    When every operation that requires credentials is called without credentials
    Then every one of them answered 401
    And the scenario called exactly the operations "listDemoTenants,createDemoTenant,getDemoTenant,updateDemoTenant" for demos
    When every operation that requires credentials is called with the bearer token "not-a-token"
    Then every one of them answered 401
    When every operation that requires credentials is called with a JWT signed by an unknown key
    Then every one of them answered 401

  Scenario: Either of its two keys proves the service, and nothing else does
    Given the platform has a service for demos
    And an organization "customer" with the owner "alice"
    When the service for demos asks for a JWT for "urn:fundus:installation" signed with the key "demo-next"
    Then the response status is 200
    When the service for demos asks for a JWT for "urn:fundus:installation" signed with the key "stolen"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    # Never a JWT for itself in a tenant.
    When the service for demos asks for a JWT for "urn:fundus:tenant:{customer.id}" signed with the key "demo"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    # A product gets none for the installation.
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:installation
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:installation
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "customer"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    # A secret is no way in, and the log holds no assertion.
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic ZGVtbzpkZW1v"
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:installation
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    And the log of the replica does not contain "client_assertion"

  @operation:listDemoTenants:404 @operation:createDemoTenant:404
  Scenario: At a public address neither the operations nor the service exist
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And I remember an assertion of the service for demos for the address of "acme" as "client"
    And the request header "Host" is "{acme.host}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:installation&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When a service sends POST "/api/platform/v1/auth/oauth/token" to the internal address
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    When the service for demos asks for a JWT for "urn:fundus:installation" signed with the key "demo"
    And I remember the response value "/access_token" as "installation"
    Given the request header "Host" is "{acme.host}"
    And the request header "Authorization" is "Bearer {installation}"
    When a service sends GET "/api/platform/v1/demo-tenants" to the internal address
    Then the response status is 404
    And the response matches the documented schema
    Given the request header "Host" is "{acme.host}"
    And the request header "Authorization" is "Bearer {installation}"
    When a service sends POST "/api/platform/v1/demo-tenants" to the internal address
    Then the response status is 404
    And the response matches the documented schema
    When I send GET "/api/platform/v1/demo-tenants" to tenant "acme"
    Then the response status is 404
    When I send POST "/api/platform/v1/demo-tenants" to tenant "acme"
    Then the response status is 404
    When I send GET "/api/platform/v1/demo-tenants/{acme.id}" to tenant "acme"
    Then the response status is 404
    When I send PATCH "/api/platform/v1/demo-tenants/{acme.id}" to tenant "acme"
    Then the response status is 404
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/demo-tenants"
    Then the response status is 404

  Scenario: Without the configuration there is no service for demos and no operation
    Given the platform also answers at its internal address over mutual TLS
    When the service for demos asks for a JWT for "urn:fundus:installation" signed with the key "demo"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    When a service sends GET "/api/platform/v1/demo-tenants" to the internal address
    Then the response status is 404
    When a service sends POST "/api/platform/v1/demo-tenants" to the internal address
    Then the response status is 404
    When a service sends GET "/api/platform/v1/demo-tenants/01900000-0000-7000-8000-000000000000" to the internal address
    Then the response status is 404
    When a service sends PATCH "/api/platform/v1/demo-tenants/01900000-0000-7000-8000-000000000000" to the internal address
    Then the response status is 404

  @operation:listDemoTenants:403 @operation:getDemoTenant:403 @operation:createDemoTenant:403 @operation:updateDemoTenant:403
  Scenario: The right is a relationship in SpiceDB, which goes with the configuration
    A replica that starts without the service deletes the relationship. The one that still
    names the service accepts its JWT, but SpiceDB decides.
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And a platform without a service for demos starts on the same installation
    When the service for demos sends GET "/api/platform/v1/demo-tenants"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    When the service for demos sends GET "/api/platform/v1/demo-tenants/{acme.id}"
    Then the response status is 403
    And the response matches the documented schema
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 403
    And the response matches the documented schema
    When the service for demos changes "acme" to '{ "status": "suspended" }'
    Then the response status is 403
    And the response matches the documented schema

  Scenario Outline: A configuration that cannot work stops the start (<case>)
    When the service is started with the setting "platform.demos" set to the JSON '<demos>'
    Then the service did not start
    And its log says "<message>"

    Examples:
      | case                 | demos                                                                                                                | message                                                              |
      | an unknown product   | { "products": ["nothing"] }                                                                                          | platform.demos.products: nothing is not in platform.products         |
      | the slug of another  | { "service": { "slug": "notes", "jwks": { "keys": [{ "kty": "EC", "crv": "P-256", "x": "x", "y": "y" }] } } }        | platform.demos.service: notes is the slug of another service         |
      | no internal address  | { "service": { "slug": "demo", "jwks": { "keys": [{ "kty": "EC", "crv": "P-256", "x": "x", "y": "y" }] } } }         | platform.demos.service needs platform.internalAddress                |
      | the normal domain    | { "baseDomain": "platform.test" }                                                                                    | platform.demos.baseDomain may not be platform.baseDomain             |
      | a domain above it    | { "baseDomain": "test" }                                                                                             | platform.demos.baseDomain may not be platform.baseDomain             |
      | no domain but a URL  | { "baseDomain": "https://demos.test" }                                                                               | demos.baseDomain                                                     |
      | no keys              | { "service": { "slug": "demo", "jwks": { "keys": [] } } }                                                            | Invalid configuration                                                |
