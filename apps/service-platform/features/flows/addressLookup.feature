Feature: The gateway looks up what the host of a request is
  `service-gateway` asks with the headers `X-Fundus-Lookup: address` and
  `X-Fundus-Admission: 1` what the `Host` of a request is, before it reads
  any credential: the operator address, the stored address of a tenant with
  the tenant's id and whether it is suspended, or no address of the
  installation (`404`). A tenant that is still being set up has no address
  yet. Only the gateway asks: it removes both headers from the requests of
  clients.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"

  @smoke
  Scenario: The address of a tenant names the tenant
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "address"
    And the request header "X-Fundus-Admission" is "1"
    When I send GET "/" to tenant "acme"
    Then the response status is 200
    And the response value "/address" is "tenant"
    And the response value "/tenantId" is "{acme.id}"
    And the response value "/isSuspended" is "false"

  Scenario: The operator address is no tenant's
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "address"
    And the request header "X-Fundus-Admission" is "1"
    And the request header "Host" is "platform.test:{servicePort}"
    When I send GET "/"
    Then the response status is 200
    And the response value "/address" is "operator"
    And the response has no value "/tenantId"

  Scenario: Any other host is no address
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "address"
    And the request header "X-Fundus-Admission" is "1"
    And the request header "Host" is "nobody-{scenario}.platform.test:{servicePort}"
    When I send GET "/"
    Then the response status is 404
    And the response is the error "not_found"

  Scenario: The address of a suspended tenant says so
    Given "olga" sets the status of tenant "acme" to "suspended"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "address"
    And the request header "X-Fundus-Admission" is "1"
    When I send GET "/" to tenant "acme"
    Then the response status is 200
    And the response value "/tenantId" is "{acme.id}"
    And the response value "/isSuspended" is "true"

  Scenario: The address lookup is the gateway's own
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "address"
    When I send GET "/" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: The gateway asks for the hosts of all service addresses, whatever the host of the request
    An installation without `platform.serviceAddresses` has none.
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "service-addresses"
    And the request header "X-Fundus-Admission" is "1"
    And the request header "Host" is "nobody-{scenario}.platform.test:{servicePort}"
    When I send GET "/"
    Then the response status is 200
    And the response value "/hosts" is "[]"
    Given the request header "X-Fundus-Lookup" is "service-addresses"
    When I send GET "/" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
