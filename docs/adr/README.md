# Architecture Decision Records

This directory contains project Architecture Decision Records (ADRs). Each record captures a significant technical decision, its context, and its consequences.

## Numbering

ADR identifiers are zero-padded numeric identifiers and are independent of GitHub issue numbers. The first ADR in this repository uses `0010` to align with the authentication architecture decision tracked by GitHub issue #10; future ADRs should use the next available identifier (`0011`, `0012`, and so on), regardless of the related issue number.

## Records

- [ADR 0010: Authentication architecture, token handling, and PostgREST boundary](0010-authentication-architecture.md) — proposed SPA/MSAL architecture, API token boundary, session/state strategy, and PostgREST constraints.
