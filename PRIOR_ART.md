# Prior Art and Gap Analysis: code-auditor

code-auditor sits next to established tools in this space. This page describes what common
alternatives cover and where code-auditor adds value.

## Capability comparison

| Capability | code-auditor | Typical alternative |
| --- | :---: | :---: |
| One pass for security, quality, and package checks | Yes | Separate tools |
| Zero runtime dependencies | Yes | Large dependency tree |
| Reports in Markdown, JSON, and HTML | Yes | One format |

## The gap this project closes

Code review misses the same issues every time: a committed secret, a leftover console.log, an eval call, a stale TODO. code-auditor scans files, directories, package.json, and dependencies in one pass, scores the health of the codebase, and writes reports in Markdown, JSON, or HTML.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/code-auditor/discussions).
