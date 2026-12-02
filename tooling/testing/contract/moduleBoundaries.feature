@contract @modules
Feature: Contract: internal modules keep to their own tables
  The internal modules of a service own their tables, prefixed with the
  module name, and use each other only through their `index.ts` (ADR
  G-0011 §12). Checked as a lint rule on the source, with the tables read
  from the service's schema (ADR G-0013 §3.8).

  Scenario: No module reaches into another
    Then no internal module reaches into the files or tables of another
