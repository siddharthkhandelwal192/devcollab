# Contributing to DevCollab

Thank you for helping improve DevCollab. This guide documents the workflows
that are supported by the repository today.

## Prerequisites

- Git
- Node.js 20 or newer
- npm with support for lockfile version 3

Docker and Redis are not prerequisites for the current application.

## Local setup

```bash
git clone https://github.com/siddharthkhandelwal192/devcollab.git
cd devcollab
npm ci
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env.local
```

Do not commit `.env`, `.env.local`, tokens, credentials, or other secrets.

## Repository architecture

- `apps/web` is a Next.js App Router application. It contains the Monaco
  editor, room routes, Yjs document state, awareness state, and the custom
  browser-side Socket.IO provider.
- `apps/server` is an Express and Socket.IO service. It creates room IDs,
  exposes `/healthz`, tracks participants, relays Yjs protocol messages, and
  stores room state in memory.
- Root npm scripts coordinate the workspaces.

The current server is single-process and ephemeral. Redis, durable storage,
authentication, and code execution are not implemented.

## Create a branch

Start from an up-to-date `main` branch:

```bash
git switch main
git pull --ff-only
git switch -c <type>/<short-description>
```

Use lowercase, hyphen-separated descriptions. Recommended prefixes are:

- `feat/` for user-facing features
- `fix/` for bug fixes
- `docs/` for documentation-only changes
- `test/` for test coverage
- `refactor/` for behaviour-preserving restructuring
- `chore/` for maintenance and tooling
- `security/` for non-embargoed hardening work

Do not put confidential vulnerability details in branch names.

## Run development services

Copy the example environments during setup, then start each service in a
separate terminal:

```bash
npm run dev:server
```

```bash
npm run dev:web
```

The web app uses port 3000 and the server defaults to port 4000.

## Tests, linting, type checks, and builds

Before opening a pull request, run:

```bash
npm run lint
npm run typecheck
npm run build
```

Or run all three in sequence:

```bash
npm run check
```

No automated test runner or formatting checker is configured yet. State that
clearly in the pull request, include the manual scenarios you exercised, and
do not claim that tests passed if no test suite ran. When introducing a test
harness, add a root workspace script and update this guide in the same change.

## Coding expectations

- Keep TypeScript strict and avoid weakening compiler or lint rules to bypass
  a real error.
- Preserve the Yjs sync/awareness protocol boundary between the web and server
  workspaces.
- Validate new untrusted inputs at the boundary where they enter the system.
- Clean up sockets, awareness state, documents, intervals, and event listeners.
- Avoid application-wide architecture changes in otherwise focused pull
  requests.
- Never log secrets or collaborative document content unnecessarily.
- Follow the existing style in the file you edit. `.editorconfig` defines the
  basic whitespace rules; no automated formatter is currently authoritative.

## Documentation and tests

Update the README, environment examples, deployment notes, or contributor
guide whenever commands, configuration, architecture, or behaviour change.
Avoid speculative feature and performance claims.

Behaviour changes should include tests when a suitable harness exists. Until
then, document reproducible manual verification. Bug fixes should describe the
regression and the scenario that proves it is fixed.

## Commit messages

Write concise, imperative commit subjects, for example:

```text
fix: validate room identifiers before joining
docs: clarify in-memory room lifecycle
```

Keep unrelated changes in separate commits. Explain security or compatibility
trade-offs in the commit body when they are not obvious from the diff.

## Pull-request process

1. Search existing issues and pull requests.
2. Open or reference an issue for non-trivial work.
3. Keep the change focused and rebase or merge the latest `main` as needed.
4. Run the applicable checks and record exact results.
5. Complete the pull-request template, including security and compatibility
   sections.
6. Update documentation and tests with the implementation.
7. Address review feedback and keep discussion respectful.

Maintainers may request smaller commits, additional validation, or a narrower
scope before merge.

## Report bugs

Use the
[bug report form](https://github.com/siddharthkhandelwal192/devcollab/issues/new?template=bug_report.yml).
Include reproducible steps, environment details, and redacted logs. Search
existing issues first and remove secrets before submitting.

Do not report vulnerabilities as public bugs. Follow
[SECURITY.md](SECURITY.md) instead.

## Request features

Use the
[feature request form](https://github.com/siddharthkhandelwal192/devcollab/issues/new?template=feature_request.yml).
Describe the problem first, then the proposed solution and alternatives.

## Community standards

All participation is governed by the
[Code of Conduct](CODE_OF_CONDUCT.md). Security reports follow the private
process in [SECURITY.md](SECURITY.md).
