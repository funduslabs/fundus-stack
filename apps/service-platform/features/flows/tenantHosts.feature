Feature: Tenant hosts
  Every tenant stores its full address, and the gateway looks up the tenant
  of a request by the `Host` header. The operator address belongs to no
  tenant. There is no tenancy mode: one tenant or many is data. An operation
  is answered only on the hosts its `servers` list; an unknown host is a
  404 before authentication, with the body of an unknown path. The operator
  address reaches nothing but the operations for operators.

  @smoke
  Scenario: A tenant host of an existing tenant reaches the operation
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200

  Scenario: A tenant host without a tenant is not found
    Given a tenant "acme"
    And the request header "Host" is "nobody-{scenario}.platform.test"
    When I send GET "/api/platform/v1/organization"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A tenant operation is not found on the operator address
    When I send GET "/api/platform/v1/organization"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: An operator operation is not found on a tenant host
    Given a tenant "acme"
    When I send GET "/api/platform/v1/tenants" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: An operator operation reaches the operator address
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/tenants"
    Then the response status is 200

  Scenario: A host outside the installation is not found
    Given the request header "Host" is "example.org"
    When I send GET "/api/platform/v1/auth/sign-ins/01900000-0005-7616-8263-313233000000"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: A host outside the installation answers like an unknown path, for pages and products too
    Given the request header "Host" is "nobody-{scenario}.platform.test:{servicePort}"
    When I send GET "/"
    Then the response status is 404
    And the response is the error "not_found"
    And the response value "/errors/0/detail" is "No operation has the path /."
    Given the request header "Host" is "nobody-{scenario}.platform.test:{servicePort}"
    When I send GET "/api/notes/notebooks"
    Then the response status is 404
    And the response value "/errors/0/detail" is "No operation has the path /api/notes/notebooks."

  Scenario: The operator address reaches nothing but the operations for operators
    Given "olga" is signed in as an operator
    When "olga" sends GET "/"
    Then the response status is 404
    And the response is the error "not_found"
    When "olga" sends GET "/api/notes/notebooks"
    Then the response status is 404
    And the response value "/errors/0/detail" is "No operation has the path /api/notes/notebooks."
    When "olga" sends GET "/_modules/notes/remoteEntry.js"
    Then the response status is 404
    When "olga" sends GET "/api/platform/v1/auth/me"
    Then the response status is 404
    And the response value "/errors/0/detail" is "No operation has the path /api/platform/v1/auth/me."
    When "olga" sends GET "/.well-known/fundus-openapi/v1"
    Then the response status is 200

  Scenario: A JWT reaches only the data of the tenant it names, and an unreadable one nothing
    The services take the tenant from the JWT alone, so the gateway refuses
    a JWT of another tenant and one whose payload it cannot read, with the
    answer the platform gives to a request without a valid credential.

    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/organization" to tenant "globex"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response value "/errors/0/detail" is "A valid credential is required."
    Given the request header "Authorization" is "Bearer header.payload.signature"
    When I send GET "/api/platform/v1/organization" to tenant "globex"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response value "/errors/0/detail" is "A valid credential is required."
    Given the request header "Authorization" is "Bearer header.payload.signature"
    When I send GET "/api/notes/notebooks" to tenant "globex"
    Then the response status is 401
    And the response is the error "unauthenticated"
    When I send GET "/api/platform/v1/organization" to tenant "globex"
    Then the response status is 401
    And the response value "/errors/0/detail" is "A valid credential is required."

  Scenario: Two tenants at unrelated addresses each have their own issuer
    Given a tenant "acme" at the address "intranet-{scenario}.acme.example:{servicePort}"
    And a tenant "globex" at the address "sso-{scenario}.globex.example:{servicePort}"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "http://intranet-{scenario}.acme.example:{servicePort}/"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "globex"
    Then the response status is 200
    And the response value "/issuer" is "http://sso-{scenario}.globex.example:{servicePort}/"

  Scenario: The address of a tenant is what the operator sees and nothing else reaches it
    Given a tenant "acme" at the address "intranet-{scenario}.acme.example:{servicePort}"
    And "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response value "/data/attributes/host" is "intranet-{scenario}.acme.example:{servicePort}"
    Given the request header "Host" is "{acme.slug}.platform.test:{servicePort}"
    When I send GET "/.well-known/oauth-authorization-server"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: The address of a tenant cannot be the operator address
    Given "olga" is signed in as an operator
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Bad", "slug": "bad-{scenario}", "host": "platform.test:{servicePort}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 409
    And the response is the error "host_taken"
    And the error source pointer is "/data/attributes/host"

  Scenario: No tenant shares the host name of the operators on another port
    Given "olga" is signed in as an operator
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Bad", "slug": "bad-{scenario}", "host": "platform.test:1234", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 409
    And the response is the error "host_taken"

  @replica
  Scenario: The tenant endpoints answer nowhere while no operators are configured
    Given a fresh installation
    And the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                                   |
      | owner        | alice                                       |
    And the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    When I send GET "/api/platform/v1/tenants" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    Given the request header "Host" is "platform.test:{servicePort}"
    When I send GET "/api/platform/v1/tenants"
    Then the response status is 404
    And the response is the error "not_found"
    Given the request header "Host" is "platform.test:{servicePort}"
    And the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "operator@example.com", "principalType": "operator" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins"
    Then the response status is 404
    And the response is the error "not_found"

  @replica
  Scenario: The tenant endpoints answer nowhere while no operator address is configured
    Given a fresh installation
    And the service runs without an operator address
    And the request header "Host" is "platform.test:{servicePort}"
    When I send GET "/api/platform/v1/tenants"
    Then the response status is 404

  @replica
  Scenario: A tenant is still served at its address while no operators are configured
    Given a fresh installation
    And the self-hosted installation starts with the setup section:
      | address      | acme-{scenario}.platform.test:{servicePort} |
      | organisation | Acme Corp                                   |
      | owner        | alice                                       |
    And the setup section created the tenant "acme" named "Acme Corp" at the address "acme-{scenario}.platform.test:{servicePort}"
    And "alice" accepts the invitation of the installation to "acme"
    When "alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
