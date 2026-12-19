<div align="center">
  <img src="docs/banner.svg" alt="code-auditor banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/code-auditor/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/code-auditor/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/code-auditor/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/code-auditor?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/code-auditor/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/code-auditor?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">Audit source files and dependencies for security, quality, and best-practice issues.</h3>

<p align="center">Code auditing tool that analyzes source files, directories, package.json, and dependencies for security, quality, and best-practice issues.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/code-auditor/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="code-auditor dashboard" width="100%" />
</p>

## Why code-auditor?

Code review misses the same issues every time: a committed secret, a leftover console.log, an eval call, a stale TODO. code-auditor scans files, directories, package.json, and dependencies in one pass, scores the health of the codebase, and writes reports in Markdown, JSON, or HTML.

| | code-auditor | Typical alternative |
| --- | :---: | :---: |
| One pass for security, quality, and package checks | Yes | Separate tools |
| Zero runtime dependencies | Yes | Large dependency tree |
| Reports in Markdown, JSON, and HTML | Yes | One format |

## Who it's for

- Developers running a quick audit before a pull request
- Teams adding a quality gate to CI
- Maintainers reviewing a new dependency or package.json

## Key features

- Multi-file and directory auditing
- package.json validation: required fields, scripts, engines, description
- Dependency vulnerability scanning for known risky packages
- Hardcoded secret detection for passwords, API keys, and tokens
- Debug statement detection: console.log and eval() usage
- TODO/FIXME tracking and configurable line-length checks
- Markdown, JSON, and HTML reports with a 0-100 health score
- Custom ignore rules plus CLI and library API

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

```bash
npm install -g code-auditor
code-auditor audit .
code-auditor report --format markdown
```

A scored audit report in the terminal with findings grouped by severity.

## Usage

```bash
code-auditor audit ./src --format json > audit.json
code-auditor report --format html > audit.html
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Cyclomatic complexity and Halstead metrics
- Maintainability index and technical-debt estimate
- Security scoring across findings

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/code-auditor). See [LICENSE](LICENSE).
