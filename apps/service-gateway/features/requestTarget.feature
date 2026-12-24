Feature: The host of an absolute request target counts
  A client can name the host twice: in an absolute request target
  (`GET http://host/path`) and in the `Host` header. The one of the target
  counts everywhere (RFC 9112 § 3.2.2): for what the gateway looks up and
  keeps, and for what the service receives. Otherwise the gateway would keep
  what one host is under the name of the other. The stub platform knows
  `operator.stub.test`, on every port, as the operator address and every other
  host as the address of its tenant; the ports are only used here, so nothing
  about these hosts is kept before.

  Scenario Outline: A request that names two hosts changes nothing for either of them (<target> first)
    Given a gateway in front of a stub platform
    And the request header "Host" is "<header>"
    When I send GET "http://<target>/api/platform/v1/<own>" through that gateway
    Then the response status is 200
    And the stub platform received the header "host" as "<target>"
    And the stub platform received the header "x-forwarded-host" as "<target>"
    Given the request header "Host" is "<target>"
    When I send GET "/api/platform/v1/<own>" through that gateway
    Then the response status is 200
    Given the request header "Host" is "<target>"
    When I send GET "/api/platform/v1/<other>" through that gateway
    Then the response status is 404
    Given the request header "Host" is "<header>"
    When I send GET "/api/platform/v1/<other>" through that gateway
    Then the response status is 200
    Given the request header "Host" is "<header>"
    When I send GET "/api/platform/v1/<own>" through that gateway
    Then the response status is 404

    Examples:
      | target                   | header                   | own          | other        |
      | acme.stub.test:4101      | operator.stub.test:4101  | organization | tenants      |
      | operator.stub.test:4102  | acme.stub.test:4102      | tenants      | organization |
