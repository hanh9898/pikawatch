# Security policy

pikawatch handles forge tokens and runs untrusted merge request content through LLM engines. Please report vulnerabilities privately through GitHub's **Report a vulnerability** button on the Security tab of this repository. Do not open a public issue.

There is no released version yet, so only the `main` branch is in scope.

Content-level prompt injection (an engine being persuaded to write a misleading comment) is outside the guaranteed boundary; see ADR-8 in [the strategy document](docs/strategy/macro.md). Reports of injection that leads to an action (approve, merge, token use, a green gate) are in scope.
