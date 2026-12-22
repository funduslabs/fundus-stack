Feature: List the certificate authorities of addresses of a service
  A service lists the entries it registered in an organization, by origin.
  The entries of other services stay out, and only a service lists any.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" holds a credential for "acme"
    And the product "wiki" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://orders.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    And I remember the response value "/data/id" as "orders"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://billing.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "notes" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    And I remember the response value "/data/id" as "billing"
    And the request body is:
      """
      { "data": { "type": "address-certificate-authorities", "attributes": { "origin": "https://pages.example.com", "certificateAuthority": "{customerAuthority}" } } }
      """
    And "wiki" sends POST "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    And I remember the response value "/data/id" as "pages"

  @operation:listAddressCertificateAuthorities:200
  Scenario: A service lists its own entries by origin
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{billing},{orders}" in this order
    And the response does not list the resource "{pages}"
    And the response matches the documented schema

  @operation:listAddressCertificateAuthorities:200
  Scenario: Pages and sparse fieldsets
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities?page[size]=1&sort=-origin&fields[address-certificate-authorities]=origin" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{orders}" in this order
    And the response value "/data/0/attributes/origin" is "https://orders.example.com"
    And the response has no value "/data/0/attributes/certificateAuthority"
    And the response has the value "/links/next"

  @operation:listAddressCertificateAuthorities:400
  Scenario: A page size out of range is a bad request
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities?page[size]=0" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listAddressCertificateAuthorities:403
  Scenario: A user lists no entries
    When "alice" sends GET "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:listAddressCertificateAuthorities:401
  Scenario: Without a credential nobody lists them
    When I send GET "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 401

  @operation:listAddressCertificateAuthorities:429
  Scenario: Too many requests are limited
    Given "notes" has used up the rate limit
    When "notes" sends GET "/api/platform/v1/address-certificate-authorities" to tenant "acme"
    Then the response status is 429
