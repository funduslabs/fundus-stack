Feature: The address of a service leads to its public operations and to nothing else
  `platform.serviceAddresses` gives a service an address of its own, for
  people who have no tenant yet (policy § 9.5 (9)). The gateway forwards only
  the operations below `/api/<slug>/` that the OpenAPI document of the service
  declares `public` and whose own `servers` name this address, and `OPTIONS` on their paths; everything
  else is `404`. The platform and the service here are stubs that record what
  they get: `sample.service.test` is the address of the service `sample`.

  Background:
    Given a gateway in front of a stub platform
    And the request header "Host" is "sample.service.test"

  Scenario: A public operation is answered without a credential, and CORS is the service's own
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Origin" is "https://website.test"
    And the request header "Idempotency-Key" is "key-1"
    And the request body is "a body"
    When I send POST "/api/sample/v1/requests?from=site" through that gateway
    Then the response status is 200
    And the stub service received POST "/api/sample/v1/requests?from=site"
    And the stub service received the body "a body"
    And the stub service received these headers:
      | header            | value                    |
      | content-type      | application/vnd.api+json |
      | origin            | https://website.test     |
      | idempotency-key   | key-1                    |
      | x-forwarded-host  | sample.service.test      |
    And the response header "access-control-allow-origin" is "https://website.test"
    And the response header "access-control-expose-headers" is "Retry-After"
    And the response header "vary" is "Origin"
    And the access log names the path "/api/sample/v1/requests" of the answer
    And the stub platform received no request

  Scenario: The browser asks the service before a request
    Given the request header "Origin" is "https://website.test"
    And the request header "Access-Control-Request-Method" is "POST"
    When I send OPTIONS "/api/sample/v1/requests" through that gateway
    Then the response status is 204
    And the stub service received OPTIONS "/api/sample/v1/requests"
    And the response header "access-control-allow-origin" is "https://website.test"
    And the response header "access-control-allow-methods" is "POST"

  Scenario: No cookie and no Authorization passes in either direction
    There is no session at this address, so a session cookie of another origin
    is no forged request and a JWT is no wrong one: both are only left out.
    Given the request header "Cookie" is "__Host-fundus_session=user-{scenario}; other=1"
    And the request header "Authorization" is "Bearer eyJhbGciOiJSUzI1NiJ9.eyJ0ZW5hbnRJZCI6Im90aGVyIn0.c2ln"
    And the request header "Origin" is "https://website.test"
    When I send POST "/api/sample/v1/requests" through that gateway
    Then the response status is 200
    And the stub service received these headers:
      | header        | value |
      | cookie        |       |
      | authorization |       |
    And the stub platform was asked for 0 exchanges
    And the response has no header "set-cookie"
    And the response has no header "authorization"

  Scenario: The service learns the client address from the gateway alone
    The proxy in front of the gateway adds the address it saw at the end.
    Given the request header "X-Forwarded-For" is "198.51.100.66, 203.0.113.9"
    And the request header "Forwarded" is "for=198.51.100.66"
    And the request header "X-Real-IP" is "198.51.100.66"
    And the request header "True-Client-IP" is "198.51.100.66"
    And the request header "X-Forwarded-Prefix" is "/evil"
    And the request header "X-Forwarded-Host" is "evil.test"
    And the request header "X-Fundus-Admission" is "1"
    And the request header "X-HTTP-Method-Override" is "DELETE"
    And the request header "X-Original-URL" is "/api/sample/v1/members"
    When I send POST "/api/sample/v1/requests" through that gateway
    Then the response status is 200
    And the stub service received these headers:
      | header                 | value               |
      | x-forwarded-for        | 203.0.113.9         |
      | forwarded              |                     |
      | x-real-ip              |                     |
      | true-client-ip         |                     |
      | x-forwarded-prefix     |                     |
      | x-forwarded-host       | sample.service.test |
      | x-fundus-admission     |                     |
      | x-http-method-override |                     |
      | x-original-url         |                     |

  Scenario: Everything that is no public operation of the service is not found
    `reports` and `jobs` are declared public, but for other addresses, and
    `drafts` for none itself, though the whole document names this one; the
    health checks, the version and the document never belong here; `export`
    is not public, though the template `items/{id}` beside it is.
    Then every one of these requests to "sample.service.test" is answered with 404 and reaches nobody:
      | method  | path                                          |
      | GET     | /api/sample/v1/requests                       |
      | HEAD    | /api/sample/v1/requests                       |
      | DELETE  | /api/sample/v1/requests                       |
      | TRACE   | /api/sample/v1/requests                       |
      | GET     | /api/sample/v1/items/export                   |
      | OPTIONS | /api/sample/v1/items/export                   |
      | GET     | /api/sample/v1/members                        |
      | POST    | /api/sample/v1/members                        |
      | OPTIONS | /api/sample/v1/members                        |
      | GET     | /api/sample/v1/reports                        |
      | GET     | /api/sample/v1/jobs                           |
      | GET     | /api/sample/v1/drafts                         |
      | OPTIONS | /api/sample/v1/drafts                         |
      | GET     | /api/sample/v1/unknown                        |
      | GET     | /api/sample/v1/secrets                        |
      | GET     | /api/sample/v1/health/live                    |
      | GET     | /api/sample/v1/health/ready                   |
      | GET     | /api/sample/v1/version                        |
      | OPTIONS | /api/sample/v1/version                        |
      | GET     | /.well-known/fundus-openapi/v1                |
      | POST    | /api/sample/v2/requests                       |
      | POST    | /api/sample/requests                          |
      | GET     | /api/sample                                   |
      | POST    | /api/limited/v1/requests                      |
      | GET     | /api/platform/v1/tenants                      |
      | POST    | /api/platform/v1/auth/sign-ins                |
      | GET     | /api/platform/v1/health/ready                 |
      | GET     | /.well-known/openid-configuration             |
      | POST    | /_internal/client-certificates                |
      | GET     | /_modules/notes/remoteEntry.js                |
      | POST    | /_modules/notes/remoteEntry.js                |
      | GET     | /                                             |
      | GET     | /static/js/index.js                           |
      | OPTIONS | *                                             |
      | GET     | /health/live                                  |
      | GET     | /health/ready                                 |
      | GET     | /version                                      |

  Scenario: A path in another spelling leads nowhere
    Then every one of these requests to "sample.service.test" is answered with 404 and reaches nobody:
      | method | path                                              |
      | POST   | /api/sample/v1/requests/                          |
      | POST   | //api/sample/v1/requests                          |
      | POST   | /api//sample/v1/requests                          |
      | POST   | /api/sample/v1/./requests                         |
      | POST   | /api/sample/v1/items/../requests                  |
      | GET    | /api/sample/v1/items/../members                   |
      | GET    | /api/sample/v1/items/%2e%2e/members               |
      | GET    | /api/sample/v1/items/..%2fmembers                 |
      | GET    | /api/sample/v1/items/..%5cmembers                 |
      | GET    | /api/sample/v1/items/..\members                   |
      | GET    | /api/sample/v1/items/%65xport                     |
      | GET    | /api/sample/v1/items/                             |
      | POST   | /api/sample/v1%2frequests                         |
      | POST   | /api%2fsample/v1/requests                         |
      | POST   | /API/sample/v1/requests                           |
      | POST   | /api/Sample/v1/requests                           |
      | POST   | /api/sample/v1/REQUESTS                           |
      | POST   | /api/sample/v1/reque%73ts                         |
      | POST   | /api/sample/v1/requests;x=1                       |
      | GET    | /api/sample/../platform/v1/tenants                |
      | GET    | /api/sample/v1/items/../../../platform/v1/tenants |
      | GET    | /x/../version                                     |

  Scenario: An absolute request target counts, whatever the Host header says
    Then every one of these requests to "sample.service.test" is answered with 404 and reaches nobody:
      | method | path                                                    |
      | GET    | http://sample.service.test/api/sample/v1/members         |
      | GET    | http://limited.service.test/api/sample/v1/requests       |
      | GET    | http:///sample.service.test/api/sample/v1/items/7        |
    When I send GET "http://sample.service.test/api/sample/v1/items/7" through that gateway
    Then the response status is 200
    And the stub service received GET "/api/sample/v1/items/7"
    Given the request header "Host" is "acme.stub.test"
    When I send GET "http://sample.service.test/api/platform/v1/organization" through that gateway
    Then the response status is 404
    And the stub platform received no request

  Scenario: Nobody can make the gateway take one address for another
    The gateway keeps what a host is. An absolute target must not store the
    answer for the `Host` header under the name of the target.
    When I send GET "http://{scenario}.stub.test/api/platform/v1/organization" through that gateway
    Then the response status is 200
    And the stub platform received the header "host" as "{scenario}.stub.test"
    Given the request header "Host" is "{scenario}.stub.test"
    When I send GET "/api/platform/v1/organization" through that gateway
    Then the response status is 200
    And the stub service received 0 requests

  Scenario Outline: The Host header in another spelling is the same address or none (<host>)
    `items/7` is public, so a `404` here means that the host leads nowhere.
    Given the request header "Host" is "<host>"
    When I send GET "/api/sample/v1/items/7" through that gateway
    Then the response status is <status>
    And the stub service received <count> requests
    And the stub platform received no request
    Given the request header "Host" is "<host>"
    When I send GET "/api/sample/v1/members" through that gateway
    Then the response status is 404
    And the stub service received <count> requests

    Examples:
      | host                      | status | count |
      | SAMPLE.Service.Test       | 200    | 1     |
      | sample.service.test:80    | 200    | 1     |
      | sample.service.test.      | 404    | 0     |
      | sample.service.test:4000  | 404    | 0     |
      | x.sample.service.test     | 404    | 0     |

  Scenario: A template with a parameter in a part of a segment protects its operation
    `orders/{id}:cancel` and `items/{id}.pdf` are not public, the templates
    `orders/{id}` and `items/{id}` beside them are. `codes/{id}:redeem` is public, but the gateway
    never serves such a template.
    Then every one of these requests to "sample.service.test" is answered with 404 and reaches nobody:
      | method  | path                                |
      | POST    | /api/sample/v1/orders/7:cancel      |
      | POST    | /api/sample/v1/orders/7%3Acancel    |
      | POST    | /api/sample/v1/orders/7%3acancel    |
      | GET     | /api/sample/v1/items/7.pdf          |
      | HEAD    | /api/sample/v1/items/7.pdf          |
      | POST    | /api/sample/v1/codes/7:redeem       |
      | OPTIONS | /api/sample/v1/codes/7:redeem       |
    When I send POST "/api/sample/v1/orders/7" through that gateway
    Then the response status is 200
    And the stub service received POST "/api/sample/v1/orders/7"

  Scenario: A path that cannot be decoded is a bad request, as at every address
    Then every one of these requests to "sample.service.test" is answered with 400 and reaches nobody:
      | method | path                     |
      | GET    | /api/sample/v1/items/%zz |

  Scenario: The servers of a path count for its operations
    When I send GET "/api/sample/v1/notices" through that gateway
    Then the response status is 200

  Scenario: The gateway's own paths are never served at a service address, whatever happens to the lookup
    The lookup of `broken.service.test` fails. A long header does not reach the
    lookup, so nobody can make it fail.
    Then every one of these requests to "broken.service.test" is answered with 404 and reaches nobody:
      | method | path          |
      | GET    | /version      |
      | GET    | /health/live  |
      | GET    | /health/ready |
    And every one of these requests to "broken.service.test" is answered with 502 and reaches nobody:
      | method | path                    |
      | POST   | /api/broken/v1/requests |
      | GET    | /                       |
    Given the request has a header of 15900 bytes
    And the request header "Host" is "sample.service.test"
    When I send GET "/api/sample/v1/members" through that gateway
    Then the response status is 404
    Given the request has a header of 15900 bytes
    And the request header "Host" is "sample.service.test"
    When I send GET "/version" through that gateway
    Then the response status is 404

  Scenario: The gateway's own paths wait for nothing at any other host
    The platform never answers what `silent.stub.test` is.
    Then GET "/health/live" at "silent.stub.test" is answered with 200 within 1000 milliseconds
    And GET "/version" at "silent.stub.test" is answered with 200 within 1000 milliseconds

  Scenario: An operation is public only as long as the service says so
    The gateway reads the document again after half a second here, and an
    unreadable one counts until it is four seconds old.
    Given the document of the service "changing" is published
    And the request header "Host" is "changing.service.test"
    When I send POST "/api/changing/v1/requests" through that gateway
    Then the response status is 200
    Given the document of the service "changing" is withdrawn
    When 600 milliseconds pass
    Given the request header "Host" is "changing.service.test"
    When I send POST "/api/changing/v1/requests" through that gateway
    Then the response status is 404
    Given the document of the service "changing" is published
    When 600 milliseconds pass
    Given the request header "Host" is "changing.service.test"
    When I send POST "/api/changing/v1/requests" through that gateway
    Then the response status is 200
    Given the document of the service "changing" is unreadable
    When 1000 milliseconds pass
    Given the request header "Host" is "changing.service.test"
    When I send POST "/api/changing/v1/requests" through that gateway
    Then the response status is 200
    When 3500 milliseconds pass
    Given the request header "Host" is "changing.service.test"
    When I send POST "/api/changing/v1/requests" through that gateway
    Then the response status is 404
    Given the document of the service "changing" is published
    When 600 milliseconds pass
    Given the request header "Host" is "changing.service.test"
    When I send POST "/api/changing/v1/requests" through that gateway
    Then the response status is 200

  Scenario: A large body passes, a stalled one ends
    The gateway limits no body: the service has to. One that does not go on
    ends with `durations.forwardTimeout`.
    Given the request body has 20000000 bytes
    When I send POST "/api/sample/v1/uploads" through that gateway
    Then the response status is 200
    And the stub service received the body "<20000000 bytes>"
    And a POST to "/api/sample/v1/uploads" at "sample.service.test" whose body stalls is answered with 504

  Scenario Outline: A request to switch the protocol stays a plain request (<upgrade>)
    Given the request header "Connection" is "Upgrade"
    And the request header "Upgrade" is "<upgrade>"
    And the request header "Sec-WebSocket-Key" is "dGhlIHNhbXBsZSBub25jZQ=="
    And the request header "Sec-WebSocket-Version" is "13"
    When I send GET "/api/sample/v1/<path>" through that gateway
    Then the response status is <status>
    And the stub service received <count> requests

    Examples:
      | upgrade   | path    | status | count |
      | websocket | items/7 | 200    | 1     |
      | websocket | members | 404    | 0     |
      | h2c       | members | 404    | 0     |

  Scenario: Server-sent events of a public operation pass, others are not found
    Given the request header "Accept" is "text/event-stream"
    Then every one of these requests to "sample.service.test" is answered with 404 and reaches nobody:
      | method | path                    |
      | GET    | /api/sample/v1/members  |
      | GET    | /api/platform/v1/events |
    When I send GET "/api/sample/v1/stream" through that gateway
    Then the response status is 200
    And the response content type is "text/event-stream"

  Scenario: Nothing is served while the document of the service was never read
    Then every one of these requests to "unread.service.test" is answered with 404 and reaches nobody:
      | method  | path                    |
      | POST    | /api/unread/v1/requests |
      | OPTIONS | /api/unread/v1/requests |
      | GET     | /api/unread/v1/version  |

  Scenario: A refused request is in the access log without what the client chose
    When I send GET "/api/sample/v1/secret-{scenario}" through that gateway
    Then the response status is 404
    And the response is the error "not_found"
    And the access log names the path "/api/sample/{path}" of the answer
    Given the request header "Host" is "sample.service.test"
    When I send GET "/version" through that gateway
    Then the response status is 404
    And the access log names the path "/{path}" of the answer

  Scenario: The requests of a client are limited, whatever address it claims
    The stub service `limited` allows two requests per client address and minute.
    Given the request header "Host" is "limited.service.test"
    And the request header "X-Forwarded-For" is "198.51.100.1, 203.0.113.10"
    When I send POST "/api/limited/v1/requests" through that gateway
    Then the response status is 200
    Given the request header "Host" is "limited.service.test"
    And the request header "X-Forwarded-For" is "198.51.100.2, 203.0.113.10"
    When I send POST "/api/limited/v1/requests" through that gateway
    Then the response status is 200
    Given the request header "Host" is "limited.service.test"
    And the request header "X-Forwarded-For" is "198.51.100.3, 203.0.113.10"
    When I send POST "/api/limited/v1/requests" through that gateway
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "retry-after"
    And the stub service received 2 requests
    Given the request header "Host" is "limited.service.test"
    And the request header "X-Forwarded-For" is "203.0.113.11"
    When I send POST "/api/limited/v1/requests" through that gateway
    Then the response status is 200

  Scenario: The gateway's own health checks stay reachable for probes
    Given the request header "Host" is "127.0.0.1"
    When I send GET "/health/live" through that gateway
    Then the response status is 200
    Given the request header "Host" is "acme.stub.test"
    When I send GET "/version" through that gateway
    Then the response status is 200
