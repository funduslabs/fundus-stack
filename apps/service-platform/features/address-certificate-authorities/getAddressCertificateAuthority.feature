Feature: Get the certificate authority of an address
  A service reads one of its entries with the ETag that changing or removing
  it needs. An entry of another service or of another organization is not
  found.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://service.acme.example.com:8443", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    And I remember the response value "/data/id" as "authority"
    And I remember the response header "ETag" as "etag"

  @operation:getAddressCertificateAuthority:200
  Scenario: A service reads its entry
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{authority}"
    And the response value "/data/attributes/origin" is "https://service.acme.example.com:8443"
    And the response has the header "ETag"
    And the response matches the documented schema
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities/{authority}?fields[address-certificate-authorities]=origin" to tenant "acme"
    Then the response has no value "/data/attributes/certificateAuthority"

  @operation:getAddressCertificateAuthority:404
  Scenario: The entry of another service is not found
    Given the product "wiki" holds a credential for "acme"
    When "wiki" sends GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getAddressCertificateAuthority:403
  Scenario: A user reads no entry
    When "alice" sends GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:getAddressCertificateAuthority:401
  Scenario: Without a credential nobody reads it
    When I send GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 401

  @operation:getAddressCertificateAuthority:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities/{authority}" to tenant "acme"
    Then the response status is 429
