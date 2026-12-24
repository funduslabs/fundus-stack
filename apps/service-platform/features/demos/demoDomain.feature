@replica
Feature: Demos have a base domain of their own
  With `platform.demos.baseDomain` every demo is directly below that domain
  and no other tenant is at or below it. The names of
  `platform.reservedHosts` and the operator address belong to no tenant on
  either domain. The domain can be unrelated to `platform.baseDomain` or
  below it. A demo stays a tenant like every other: it is reached only at its
  address, and its sessions and tokens work nowhere else. `oneBaseDomain.feature`
  has the installation without the setting.

  @operation:createTenant:201 @operation:createTenant:409 @operation:createTenant:422
  Scenario Outline: Demos and all other tenants are created on domains of their own (<case>)
    Given the demos of the installation are below the domain "<domain>"
    And "olga" is signed in as an operator
    Then "olga" creating these tenants is answered with:
      | kind   | slug               | host                                    | status | answer                                      |
      | tenant | acme-{scenario}    |                                         | 201    | acme-{scenario}.platform.test:{servicePort} |
      | demo   | tryout-{scenario}  |                                         | 201    | tryout-{scenario}.{demoDomain}              |
      | demo   | named-{scenario}   | named-{scenario}.{demoDomain}           | 201    | named-{scenario}.{demoDomain}               |
      | demo   | normal-{scenario}  | normal-{scenario}.platform.test:{servicePort} | 422 | validation_failed                        |
      | demo   | deep-{scenario}    | deep.er-{scenario}.{demoDomain}         | 422    | validation_failed                           |
      | demo   | alike-{scenario}   | alike-{scenario}-{demoDomain}           | 422    | validation_failed                           |
      | demo   | evil-{scenario}    | evil-{scenario}.evil-{demoDomain}       | 422    | validation_failed                           |
      | demo   | port-{scenario}    | port-{scenario}.<hostname>:1234         | 422    | validation_failed                           |
      | demo   | domain-{scenario}  | {demoDomain}                            | 422    | validation_failed                           |
      | demo   | www                |                                         | 409    | host_reserved                               |
      | tenant | www                |                                         | 409    | host_reserved                               |
      | tenant | below-{scenario}   | below-{scenario}.{demoDomain}           | 409    | host_reserved                               |
      | tenant | deep-{scenario}    | deep.er-{scenario}.{demoDomain}         | 409    | host_reserved                               |
      | tenant | port-{scenario}    | port-{scenario}.<hostname>:1234         | 409    | host_reserved                               |
      | tenant | domain-{scenario}  | {demoDomain}                            | 409    | host_reserved                               |
      | tenant | evil-{scenario}    | evil-{scenario}.evil-{demoDomain}       | 201    | evil-{scenario}.evil-{demoDomain}           |
      | demo   | acme-{scenario}    |                                         | 409    | slug_taken                                  |

    Examples:
      | case                 | hostname           | domain                            |
      | beside the other one | demos.test         | demos.test:{servicePort}          |
      | below the other one  | demo.platform.test | demo.platform.test:{servicePort}  |

  Scenario Outline: A demo and another tenant side by side share no session, token or address (<case>)
    Given the demos of the installation are below the domain "<domain>"
    And the service of the scenario created the organization "acme" with the owner "alice"
    And the service of the scenario created the demo "tryout" with the owner "bob"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "tryout"
    Then the response status is 200
    And the response value "/issuer" is "http://tryout-{scenario}.{demoDomain}/"
    And the response value "/authorization_endpoint" is "http://tryout-{scenario}.{demoDomain}/api/platform/v1/auth/oauth/authorize"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "http://acme-{scenario}.platform.test:{servicePort}/"
    Given the request header "Host" is "tryout-{scenario}.platform.test:{servicePort}"
    When I send GET "/.well-known/oauth-authorization-server"
    Then the response status is 404
    Given the request header "Host" is "acme-{scenario}.{demoDomain}"
    When I send GET "/.well-known/oauth-authorization-server"
    Then the response status is 404
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "tryout"
    Then the response status is 200
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    Given "bob" takes the cookies of tenant "tryout" to tenant "acme"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    Given "alice" takes the cookies of tenant "acme" to tenant "tryout"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "tryout"
    Then the response status is 401
    Given the request header "Origin" is "http://acme-{scenario}.platform.test:{servicePort}"
    When "bob" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "tryout"
    Then the response status is 403
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "tryout"
    And the product "notes" holds a credential for "tryout"
    When "notes" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response status is 200
    When "notes" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 401
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response status is 401

    Examples:
      | case                 | domain                           |
      | beside the other one | demos.test:{servicePort}         |
      | below the other one  | demo.platform.test:{servicePort} |

  Scenario: The mail to the owner of a demo leads to the domain of the demos
    Given the demos of the installation are below the domain "demos.test:{servicePort}"
    And "olga" is signed in as an operator
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test", "isDemo": true, "expiresAt": "2099-01-15T10:00:00.000Z" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And "peter" receives a mail with the subject "You are invited to Initech"
    And the mail contains "http://initech-{scenario}.demos.test:{servicePort}/invitations/accept#token="

  @operation:createDemoTenant:201 @operation:createDemoTenant:409
  Scenario Outline: The service for demos creates demos below their domain only (<case>)
    Given the platform has a service for demos below the domain "<domain>" and its operators at "ops-{scenario}.<domain>"
    And the service for demos created the demo "acme" with the invented owner "ida"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "http://acme-{scenario}.<domain>/"
    Given the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 200
    And the response value "/data/attributes/slug" is "acme-{scenario}"
    Given the request header "Idempotency-Key" is "reserved-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "mailpit", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "ida@example.com", "displayName": "Ida" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 409
    And the response is the error "host_reserved"
    Given the request header "Idempotency-Key" is "operators-{scenario}"
    And the request body is:
      """
      { "data": { "type": "demo-tenants", "attributes": { "name": "Acme", "slug": "ops-{scenario}", "expiresAt": "2099-01-01T00:00:00.000Z", "exampleOwner": { "email": "ida@example.com", "displayName": "Ida" } } } }
      """
    When the service for demos sends POST "/api/platform/v1/demo-tenants"
    Then the response status is 409
    And the response is the error "slug_taken"

    Examples:
      | case                 | domain                           |
      | beside the other one | demos.test:{servicePort}         |
      | below the other one  | demo.platform.test:{servicePort} |
