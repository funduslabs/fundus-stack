Feature: Whether features are switched off because the organization is a demo
  A product and the platform declare features that are off in demos. This
  operation tells a service and the user interface whether they are off for the
  organization of the caller, which ones, and where to ask about them. Every
  member and every service of the organization may ask. For a tenant that is no
  demo, as every customer's and every self-hosted one, nothing is off.

  @operation:getDemoMode:200
  Scenario: Nothing is off for a tenant that is no demo
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 200
    And the response value "/data/type" is "demo-modes"
    And the response value "/data/id" is "{acme.id}"
    And the response value "/data/attributes/isActive" is "false"
    And the response has the value "/data/attributes/offFeatures"
    And the response has no value "/data/attributes/offFeatures/0"
    And the response has no value "/data/attributes/contactUrl"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getDemoMode:200
  Scenario: The features of the platform and of the manifests are off in a demo, for people and services alike
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response value "/data/attributes/offFeatures/0" is "platform.add_webhooks"
    And the response value "/data/attributes/offFeatures/1" is "platform.connect_secret_sources"
    And the response value "/data/attributes/offFeatures/2" is "platform.connect_identity_providers"
    And the response value "/data/attributes/offFeatures/3" is "platform.connect_customer_services"
    And the response value "/data/attributes/offFeatures/4" is "platform.add_customer_modules"
    And the response value "/data/attributes/offFeatures/5" is "platform.store_secrets"
    And the response value "/data/attributes/offFeatures/6" is "notes.import_files"
    And the response has no value "/data/attributes/offFeatures/7"
    # The installation names no address.
    And the response has no value "/data/attributes/contactUrl"
    And the response matches the documented schema
    Given the product "notes" is enabled for the organization "tryout"
    And the product "notes" holds a credential for "tryout"
    When "notes" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode?fields[demo-modes]=isActive" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response has no value "/data/attributes/offFeatures"

  @replica @operation:getDemoMode:200
  Scenario: The features go off when the filling ends, and the link comes from the configuration
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/organization/demo-mode" to the internal address
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "false"
    And the response has no value "/data/attributes/offFeatures/0"
    And the response has no value "/data/attributes/contactUrl"
    # From then on nobody acts in the demo, so the answer is for its services.
    Given the service for demos acts as "ida" in "acme"
    When the service for demos changes "acme" to '{ "phase": "closing" }'
    Then the response status is 200
    Given the request header "Authorization" is "Bearer {ida.token}"
    When a service sends GET "/api/platform/v1/organization/demo-mode" to the internal address
    Then the response status is 401
    Given the product "notes" holds a credential for "acme"
    And the request header "Authorization" is "Bearer {notes.credential}"
    When a service sends GET "/api/platform/v1/organization/demo-mode" to the internal address
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response value "/data/attributes/offFeatures/6" is "notes.import_files"
    And the response value "/data/attributes/contactUrl" is "https://example.com/contact"
    Given the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    Given the product "notes" holds a credential for "acme"
    When "notes" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"

  @replica
  Scenario: More questions at once than the pool has connections do not hold up the platform
    A product asks on every use of a declared feature, so many questions come at once. None may hold a
    connection of the pool while it waits for another one.
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And an organization "customer" with the owner "alice"
    When 60 requests at once send GET "/api/platform/v1/organization/demo-mode" as "ida" in "acme", while "customer" is served
    Then each of these requests is answered 200

  Scenario: Nothing in the request changes the answer
    Given an organization "acme" with the owner "alice"
    And a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And the request header "X-Fundus-Tenant" is "{acme.id}"
    And the request header "X-Tenant-Id" is "{acme.id}"
    And the request header "X-Fundus-Demo" is "false"
    And the request header "X-Forwarded-Host" is "{acme.host}"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/id" is "{tryout.id}"
    And the response value "/data/attributes/isActive" is "true"
    # A parameter that could name another state or tenant is refused.
    When "bob" sends GET "/api/platform/v1/organization/demo-mode?isActive=false" to tenant "tryout"
    Then the response status is 400
    When "bob" sends GET "/api/platform/v1/organization/demo-mode?tenantId={acme.id}" to tenant "tryout"
    Then the response status is 400
    # A session of one organization is worth nothing at the address of another.
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 401

  @operation:getDemoMode:401
  Scenario: Without a credential nothing is said
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z"
    When I send GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getDemoMode:404
  Scenario: The operator address has no organization
    Given "olga" is signed in as an operator
    When "olga" sends GET "/api/platform/v1/organization/demo-mode"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getDemoMode:429
  Scenario: Too many requests are limited
    Given an organization "acme" with the owner "alice"
    And "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema
