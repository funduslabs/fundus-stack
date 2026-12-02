@contract @localization
Feature: Contract: every user-facing text exists in English and German
  Every message of the service's catalogs (i18next, `en` and `de`) exists
  and is not empty in both languages (ADR G-0011 §12). The manifest's
  texts are checked by its schema.

  Scenario: The catalogs hold every message in both languages
    Then every message of the service's catalogs exists in English and German
