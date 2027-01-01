Feature: Register the certificate authority of an address
  A service of the installation registers the certificate authority that
  issued the server certificate of an `https` origin outside the
  installation, with its own credential. The proxy then trusts it for calls
  of this organization to exactly that origin
  (`features/flows/privateAuthorities.feature`). An origin has one entry per
  organization, whichever service registered it: no service replaces or
  widens what another one trusts.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"

  @smoke @operation:createAddressCertificateAuthority:201
  @event:platform.address_certificate_authority.created
  Scenario: A service registers the authority of an origin and an event reports it
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.address_certificate_authority.*"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 201
    And the response value "/data/type" is "address-certificate-authorities"
    And the response value "/data/attributes/service" is "notes"
    And the response value "/data/attributes/origin" is "https://service.acme.example.com:8443"
    And the response has the value "/data/attributes/certificateAuthority"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "authority"
    And the webhook receiver receives a delivery of "platform.address_certificate_authority.created"
    And the delivery value "/data/addressCertificateAuthorityId" is "{authority}"
    And the delivery value "/data/service" is "notes"
    And the delivery value "/data/origin" is "https://service.acme.example.com:8443"

  @operation:createAddressCertificateAuthority:201
  Scenario: The origin is stored as the proxy compares it, and the service in the body does not count
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "service": "wiki", "origin": "https://Service.ACME.example.com:443/", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/service" is "notes"
    And the response value "/data/attributes/origin" is "https://service.acme.example.com"

  @operation:createAddressCertificateAuthority:201 @operation:createAddressCertificateAuthority:409
  Scenario: An origin that has an authority is a conflict for every service, but not in another organization
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    And the response status is 201
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the error source pointer is "/data/attributes/origin"
    And the response matches the documented schema
    Given the product "wiki" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "wiki" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    Given an organization "globex" with the owner "gary"
    And the product "wiki" holds a credential for "globex"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{otherCustomerAuthority}" } } }
      """
    When "wiki" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "globex"
    Then the response status is 201

  @operation:createAddressCertificateAuthority:201
  Scenario: An address of a server with a certificate of a public authority is registered without one
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": null } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/certificateAuthority" is "null"
    And the response value "/data/attributes/isBlocked" is "false"
    And the response matches the documented schema

  @operation:createAddressCertificateAuthority:201
  Scenario: An address is registered as blocked
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": null, "isBlocked": true } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/isBlocked" is "true"

  @operation:createAddressCertificateAuthority:422
  Scenario Outline: An address that is no https origin, or that the proxy must not reach, is refused
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "<origin>", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/origin"
    And the response matches the documented schema

    Examples:
      | origin                               |
      | http://service.acme.example.com      |
      | https://user:pass@service.example    |
      | https://service.example/base         |
      | https://service.example/?debug=1     |
      | https://service.example/#top         |
      | https://127.0.0.1                    |
      | https://169.254.169.254              |
      | https://[::1]                        |

  @operation:createAddressCertificateAuthority:422
  Scenario: A certificate authority that is no PEM is refused
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "not a certificate" } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/certificateAuthority"

  @operation:createAddressCertificateAuthority:400
  Scenario Outline: An entry without an origin or without an authority is a bad request
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { <attributes> } } }
      """
    When "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

    Examples:
      | attributes                                                                            |
      | "origin": "https://service.acme.example.com"                                          |
      | "origin": "https://service.acme.example.com", "certificateAuthority": null, "isBlocked": "yes" |
      | "certificateAuthority": "{customerAuthority}"                                         |
      | "origin": "service.acme.example.com", "certificateAuthority": "{customerAuthority}"   |

  @operation:createAddressCertificateAuthority:403
  Scenario: A user of the organization registers no authority
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "alice" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema

  @operation:createAddressCertificateAuthority:403
  Scenario: A service account of the organization registers no authority
    Given the organization "acme" has the service account "robot"
    And the service account "robot" of "acme" got an access token for "platform" as "robotToken"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "robotToken" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:createAddressCertificateAuthority:403
  Scenario: A service that acts for another service registers no authority
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=wiki
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "received"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={received}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "wiki-for-notes" uses the bearer token "{exchanged}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    When "wiki-for-notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:createAddressCertificateAuthority:401
  Scenario: Without a credential nobody registers one
    Given the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    When I send POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
