# code-auditor

> **Most auditors give you a score. code-auditor shows you the issues behind it.**

Code auditing tool that analyzes source files, directories, package.json, and dependencies for security, quality, and best-practice issues. Zero runtime dependencies. Reports in Markdown, JSON, or HTML with a 0-100 health score.

**Who it's for:** developers running a quick audit before a pull request, teams adding a quality gate to CI, and maintainers reviewing a new dependency or package.json.

<p align="center">
  <a href="https://github.com/nikhilgiri047/code-auditor/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/code-auditor/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/code-auditor/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/code-auditor?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="code-auditor dashboard: scored audit report with security, quality, and dependency issues grouped by severity" width="100%" />
</p>

### The 3 audit passes

Run code-auditor on your codebase and receive:

- **Security** — hardcoded secrets, debug statements, vulnerable dependencies
- **Quality** — console.log, eval(), TODO/FIXME, line-length violations
- **Package** — package.json validation, dependency vulnerability scanning

### What you'll get

Audit a directory or file and receive:

- **Security findings** — passwords, API keys, tokens in source
- **Debug detection** — console.log and eval() usage with line numbers
- **Maintainability** — complexity, maintainability index, technical debt estimate
- **Package health** — required fields check, scripts, engines, description
- **Vulnerability scanning** — known risky npm packages
- **TODO/FIXME tracking** with severity and configurable ignore rules
- **0-100 health score** with severity breakdown (error/warning/info)
- **Custom ignore rules** — exclude directories, files, or patterns
- **CLI** for terminals and scripts

## Contents

- [Why code-auditor?](#why-code-auditor)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 3-pass difference](#the-3-pass-difference)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why code-auditor?

Most auditors focus on one thing: security scanners, lint rules, or package checks. code-auditor does all three in one pass. Zero runtime dependencies. No cloud calls. No telemetry. Every result is computed locally and explained.

| | code-auditor | Typical alternative |
| --- | :---: | :---: |
| One pass for security, quality, and package checks | Yes | Separate tools |
| Zero runtime dependencies | Yes | Large dependency tree |
| Reports in Markdown, JSON, and HTML | Yes | One format |
| Custom ignore rules plus CLI and library API | Yes | CLI only |
| Health score across all findings | Yes | Score only for one category |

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

1. Install:

   ```bash
   npm install code-auditor
   ```

2. Audit a directory:

   ```bash
   npx code-auditor audit .
   ```

3. Generate a report:

   ```bash
   npx code-auditor report --format markdown > audit.md
   npx code-auditor report --format json > audit.json
   npx code-auditor report --format html > audit.html
   ```

4. From the CLI:

   ```bash
   code-auditor audit ./src --format json > audit.json
   ```

## Example output

```
code-auditor audit
Directory: ./src
Score: 78/100  (Pass)
Issues: 5  (error 2, warning 2, info 1)

Security:
  1. [SECRET-001] Password found in source (line 42)

Quality:
  2. [QC-012] console.log on line 17
  3. [QC-003] eval() usage detected on line 55

Package:
  4. [PKG-003] Missing description in package.json

Info:
  5. [INFO-001] TODO comment on line 100
```

## The 3-pass difference

Most auditors show you one type of issue. code-auditor shows you all three.

**Security** — detects passwords, API keys, tokens hardcoded in source, plus vulnerable npm packages.

**Quality** — detects console.log, eval(), TODO/FIXME comments, and line-length violations.

**Package** — validates package.json, checks for known risky dependencies.

This is the difference between "your code has a secret" and "your code has a secret, two debug statements, and a missing package description."

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Cyclomatic complexity and Halstead metrics
- Maintainability index formula
- Security scoring across findings
- Pattern matching for secrets, debug statements, and TODO/FIXME

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
const { CodeAuditor } = require('code-auditor');

const auditor = new CodeAuditor();
const result = auditor.auditDirectory('./src');

console.log(result.score);        // 0-100
console.log(result.errors);       // array of error findings
console.log(result.warnings);     // array of warning findings
console.log(result.info);         // array of info findings
console.log(result.stats);        // { total, error, warning, info }
console.log(auditor.getIgnored()); // list of ignored patterns
```

Advanced helpers are available on the same instance: `auditFile`, `auditPackage`, `generateReport`, `getRules`, `getFindings`.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows the scored audit report with findings grouped by severity, the 3-pass breakdown, and the health score. It supports light and dark themes. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input is source code (JavaScript/TypeScript) and package.json; other formats are not supported.
- Secret detection uses pattern matching; entropy-based detection is not supported.
- The dashboard shows sample data; load your own code to see real numbers.
- Ignore rules use simple glob patterns; complex regex is not supported.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The auditor runs on Node.js.

**Can I use it in CI?** Yes. Call `auditor.auditDirectory()` in a Node script and fail the build on a low score.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why 0-100 health score?** The score weights errors -20, warnings -10, info -2, so a clean codebase scores 100.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/code-auditor/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/code-auditor/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/code-auditor). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] Source map support for precise line-level attribution
- [ ] npm audit integration for vulnerability database
- [ ] GitHub Action for CI quality gate
- [ ] VS Code extension with inline findings

## Star this repo

If code-auditor helps you catch issues before a pull request, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/code-auditor&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/code-auditor&type=Date" alt="Star history chart" width="600" /></a>
</p>
