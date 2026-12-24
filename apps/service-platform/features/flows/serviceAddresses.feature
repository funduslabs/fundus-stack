@replica
Feature: A service with a public address of its own
  `platform.serviceAddresses` gives a service of the installation an address
  for people who have no tenant yet (policy § 9.5 (9)). The platform tells the
  gateway which host leads to which service, and no tenant can have such a
  host. What the gateway forwards there is in the features of
  `service-gateway` (`serviceAddresses.feature`); here both run together over
  mutual TLS, with the stub product as the service `front`.

  Scenario: The address belongs to the service, and to no tenant on either domain
    Given a tenant "old" at the address "api-{scenario}.demos.test:4000"
    And the service "front" has the address "api-{scenario}.demos.test:4000", and the demos of the installation are below "demos.test:{servicePort}"
    # A tenant that had the host before is not reached there any more.
    Given the request header "Host" is "api-{scenario}.demos.test:4000"
    When I send GET "/.well-known/oauth-authorization-server"
    Then the response status is 404
    Given the request header "Host" is "api-{scenario}.demos.test:4000"
    When I send GET "/api/platform/v1/auth/sign-in-methods"
    Then the response status is 404
    Given the request header "Host" is "api-{scenario}.demos.test:4000"
    When I send GET "/api/platform/v1/tenants"
    Then the response status is 404
    Given the request header "Host" is "api-{scenario}.demos.test:4000"
    When I send GET "/api/operator/v1/tenants"
    Then the response status is 404
    Given the request header "Host" is "api-{scenario}.demos.test:4000"
    When I send GET "/api/front/v1/members"
    Then the response status is 404
    And the stub product received no request below "/api/"
    Given the request header "Host" is "api-{scenario}.demos.test:4000"
    And the request header "Authorization" is "Bearer fcat_{scenario}"
    And the request body is:
      """
      {}
      """
    When I send POST "/api/front/v1/requests?a=1"
    Then the response status is 200
    And the stub product received POST "/api/front/v1/requests?a=1" without credentials
    # The service is nowhere else.
    Given the request body is:
      """
      {}
      """
    When I send POST "/api/front/v1/requests"
    Then the response status is 404
    Given "olga" is signed in as an operator
    Then "olga" creating these tenants is answered with:
      | kind   | slug            | host                            | status | answer        |
      | demo   | api-{scenario}  |                                 | 409    | host_reserved |
      | demo   | api-{scenario}  | api-{scenario}.demos.test       | 409    | host_reserved |
      | tenant | t1-{scenario}   | api-{scenario}.demos.test       | 409    | host_reserved |
      | tenant | t2-{scenario}   | api-{scenario}.demos.test:1234  | 409    | host_reserved |

  Scenario: The address is reserved on the domain of the other tenants too
    Given the service "front" has the address "api-{scenario}.platform.test", and the demos of the installation are below "demos.test:{servicePort}"
    And "olga" is signed in as an operator
    Then "olga" creating these tenants is answered with:
      | kind   | slug           | host | status | answer                                     |
      | tenant | api-{scenario} |      | 409    | host_reserved                              |
      | demo   | api-{scenario} |      | 201    | api-{scenario}.demos.test:{servicePort}    |

  Scenario Outline: A setting that cannot work stops the start (<case>)
    When the service is started with the setting "platform.serviceAddresses" set to the JSON '<addresses>'
    Then the service did not start
    And its log says "<message>"

    Examples:
      | case                      | addresses                                                                                                                                                           | message                                                       |
      | the operator address      | [{ "host": "platform.test:4000", "slug": "front", "url": "https://front:3000" }]                                                                                    | may not have the host name of platform.operatorAddress        |
      | the slug of a product     | [{ "host": "api.test", "slug": "notes", "url": "https://front:3000" }]                                                                                              | notes is the slug of a product or of an operator service      |
      | an operator service       | [{ "host": "api.test", "slug": "operator", "url": "https://front:3000" }]                                                                                           | operator is the slug of a product or of an operator service   |
      | the platform itself       | [{ "host": "api.test", "slug": "platform", "url": "https://front:3000" }]                                                                                           | The slug platform is the platform's own                       |
      | the same slug twice       | [{ "host": "api.test", "slug": "front", "url": "https://front:3000" }, { "host": "api2.test", "slug": "front", "url": "https://front:3000" }]                       | Every slug may appear once in serviceAddresses                |
      | the same host twice       | [{ "host": "api.test", "slug": "front", "url": "https://front:3000" }, { "host": "api.test", "slug": "back", "url": "https://back:3000" }]                         | Every host may appear once in serviceAddresses                |
      | a URL with a query        | [{ "host": "api.test", "slug": "front", "url": "https://front:3000/?a=1" }]                                                                                         | The URL must not carry user info, a query or a fragment       |
      | an address with a scheme  | [{ "host": "https://api.test", "slug": "front", "url": "https://front:3000" }]                                                                                      | serviceAddresses                                              |
