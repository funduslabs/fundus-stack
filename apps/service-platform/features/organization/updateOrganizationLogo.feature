Feature: Set, change or remove the logo of your organization
  Admins with `platform.manage_organization` upload a PNG, JPEG or WebP.
  The file is not trusted: the platform goes by its content, reads it in a
  child process with an empty environment, no access to other files, and limited memory
  and time, and keeps only a small PNG it draws from it.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"

  @smoke @operation:updateOrganizationLogo:200
  Scenario: An owner sets a logo and removes it again
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.organization.*"
    And the request header "If-Match" is "{etag}"
    And the request body sets the logo of "acme" to the file "wide.png"
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    And the logo is a PNG of 512 × 85 pixels without metadata
    And the response value "/data/attributes/background" is "light"
    And the response matches the documented schema
    And I remember the response header "ETag" as "etag"
    And the webhook receiver receives a delivery of "platform.organization.updated"
    And the delivery value "/data/organizationId" is "{acme.id}"
    And the delivery value "/data/changed" is "[\"logo\"]"
    And the delivery value "/actor/id" is "{alice.id}"
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "logos", "id": "{acme.id}", "attributes": { "image": null } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/image" is "null"
    When "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response value "/data/attributes/image" is "null"

  @operation:updateOrganizationLogo:200
  Scenario Outline: Every format becomes a small PNG with the background it can be seen on (<file>)
    Given the request body sets the logo of "acme" to the file "<file>"
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    And the logo is a PNG of <width> × <height> pixels without metadata
    And the response value "/data/attributes/background" is "<background>"

    Examples:
      | file                | width | height | background |
      | square.png          | 128   | 128    | light      |
      | photo.jpg           | 192   | 128    | light      |
      | mark.webp           | 64    | 64     | light      |
      | white.png           | 512   | 85     | dark       |
      # White lettering beside a green mark, and dark green lettering beside a mark with a little white.
      | white-lettering.png | 240   | 64     | dark       |
      | dark-lettering.png  | 240   | 64     | light      |
      # A JPEG brings its own background, here with much white.
      | large.jpg           | 256   | 128    | light      |

  @operation:updateOrganizationLogo:422
  Scenario Outline: What is no image of an accepted format is refused by its content (<case>)
    Given the request body sets the logo of "acme" to the content:
      """
      <content>
      """
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 422
    And the response is the error "image_format_unsupported"
    And the error source pointer is "/data/attributes/image"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response value "/data/attributes/image" is "null"

    Examples:
      | case             | content                                                                                               |
      | an SVG           | <svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script>alert(1)</script></svg>          |
      | HTML             | <html><script>alert(1)</script></html>                                                                |
      | a GIF            | GIF89a                                                                                                |

  @operation:updateOrganizationLogo:422
  Scenario Outline: An image that is broken, empty or too large is refused (<file>)
    Given the request body sets the logo of "acme" to <file>
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 422
    And the response is the error "<code>"
    And the error source pointer is "/data/attributes/image"

    Examples:
      | file                                | code                      |
      | the file "broken.png"               | image_unreadable          |
      | the file "header.jpg"               | image_unreadable          |
      | the file "scans.jpg"                | image_unreadable          |
      | the file "hidden-size.jpg"          | image_unreadable          |
      | the file "hidden-size.webp"         | image_dimensions_exceeded |
      | the file "blank.png"                | image_blank               |
      | a black PNG of 4000 × 2001 pixels   | image_dimensions_exceeded |
      | a black PNG of 30000 × 30000 pixels | image_dimensions_exceeded |

  @operation:updateOrganizationLogo:413
  Scenario: A file of more than 1 MiB is refused before it is read
    Given the request body sets the logo of "acme" to a file of 1100000 bytes
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 413
    And the response is the error "request_too_large"
    And the response matches the documented schema
    # The connection the gateway sent it over still serves the next request.
    When "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200

  @operation:updateOrganizationLogo:412
  Scenario: A change with an outdated ETag is refused
    Given the request header "If-Match" is "outdated"
    And the request body sets the logo of "acme" to the file "square.png"
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateOrganizationLogo:422
  Scenario: The logo of another organization cannot be changed
    Given an organization "globex" with the owner "gary"
    And the request header "If-Match" is "{etag}"
    And the request body sets the logo of "globex" to the file "square.png"
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/id"
    When "gary" sends GET "/api/platform/v1/organization/logo" to tenant "globex"
    Then the response value "/data/attributes/image" is "null"

  @operation:updateOrganizationLogo:403
  Scenario: A member without the permission gets forbidden
    Given the organization "acme" has the member "bob"
    And the request header "If-Match" is "{etag}"
    And the request body sets the logo of "acme" to the file "square.png"
    When "bob" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:updateOrganizationLogo:401
  Scenario: Without a session nothing changes
    Given the request body sets the logo of "acme" to the file "square.png"
    When I send PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:updateOrganizationLogo:428
  Scenario: A change without If-Match needs a precondition
    Given "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    And the request body sets the logo of "acme" to the file "square.png"
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateOrganizationLogo:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body sets the logo of "acme" to the file "square.png"
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response matches the documented schema

  @operation:updateOrganizationLogo:503
  Scenario: One conversion runs at a time, and an organization that uploads without a pause keeps no other one out
    Given an organization "globex" with the owner "gary"
    And conversions of logos are held
    When "alice" starts to upload a logo to "acme"
    And the conversion is held
    And "gary" starts to upload a logo to "globex"
    And the request header "If-Match" is "{etag}"
    And the request body sets the logo of "acme" to the file "square.png"
    And "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 503
    And the response is the error "unavailable"
    And the response matches the documented schema
    And one process converts logos and no other has started
    When the held conversion goes on
    Then the upload of "alice" is answered with 412
    And the upload of "gary" is answered with 412
    # The one that was refused for the queue did not count.
    And "alice" can upload 9 logos to "acme" before the platform answers 429

  Scenario: The process that converts reads its own files only, without secrets and with limited memory
    Given conversions of logos are held
    When "alice" starts to upload a logo to "acme"
    And the conversion is held
    Then its process has an empty environment
    When the held conversion goes on
    Then the upload of "alice" is answered with 412
    And a program started like it can read its own folder and nothing else, start nothing and take little memory
    # More pixels than the platform lets through, and more than WebAssembly has memory for.
    And the program itself answers an image of 4000 × 2001 pixels with "image_dimensions_exceeded"
    And the program itself answers an image of 10000 × 10000 pixels with "image_unreadable"

  Scenario: A conversion that hangs is stopped, and the next one works
    Given conversions of logos are held
    When "alice" starts to upload a logo to "acme"
    And the conversion is held
    Then the upload of "alice" is answered with 503
    And no process converts logos any more
    When "alice" starts to upload a logo to "acme"
    Then the upload of "alice" is answered with 412

  Scenario: A conversion that does not start is no fault of the file
    Given conversions of logos are held
    When "alice" starts to upload a logo to "acme"
    And the conversion is killed
    Then the upload of "alice" is answered with 500
    When "alice" starts to upload a logo to "acme"
    Then the upload of "alice" is answered with 412

  Scenario: An organization has a limit of its own for uploads
    Given an organization "globex" with the owner "gary"
    Then "alice" can upload 10 logos to "acme" before the platform answers 429
    And "gary" can upload 10 logos to "globex" before the platform answers 429
    # Removing a logo converts nothing.
    When "alice" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    And I remember the response header "ETag" as "etag"
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "logos", "id": "{acme.id}", "attributes": { "image": null } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
