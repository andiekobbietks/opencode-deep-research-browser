# Architecture decision records

Short, dated records of decisions that are expensive to reverse, each capturing
the context that forced the choice, the alternatives that were rejected, and the
consequences still owed. Written when the decision is made, not reconstructed
later.

| ADR | Status | Area | Summary |
|---|---|---|---|
| [0001 — Dependency vulnerability remediation (`hono`) and accepted `wrangler` residual](0001-dependency-vulnerability-remediation.md) | accepted | root `package.json` catalog, `bun.lock` | Bumped `hono` to `4.13.13`; accepted residual `wrangler` versions in deep transitive dev chains because the `pages deploy` advisory is unreachable in this codebase. |

## Open follow-ups carried by these ADRs

- ADR 0001 (Dependency vulnerability remediation) carries the following follow-ups:
  - Re-evaluate the residual `wrangler` copies (`4.50.0`, `4.110.0`, `4.123.0`)
    when `@cloudflare/vite-plugin`, `@astrojs/cloudflare`, or
    `@opencode/console-app` release versions that no longer depend on vulnerable
    `wrangler` minors.
  - Consider adding an automated lockfile advisory check to CI so future `hono`
    regressions are caught before merge.
