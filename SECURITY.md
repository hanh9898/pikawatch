# Security policy

This repository holds design documentation only: no runtime, no forge tokens, no untrusted input processing. The prototype that did all three was removed on 2026-12-18.

Report design-level security issues privately through GitHub's **Report a vulnerability** button on the Security tab. Do not open a public issue.

The design's boundary is documented in the strategy. Content-level prompt injection is outside the guaranteed boundary (ADR-8); injection that leads to an action (approve, merge, token use, a green gate) is in scope.
