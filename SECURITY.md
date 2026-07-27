# Security Policy

## Supported versions

DevCollab has no tagged releases. Security fixes are applied only to the
current `main` branch.

| Version | Supported |
| --- | --- |
| Current `main` branch | Yes |
| Untagged historical commits and forks | No |

The application is an early prototype and is not production-hardened.

## Report a vulnerability privately

Security vulnerabilities must be submitted through GitHub Private
Vulnerability Reporting using the repository's
[Security page](https://github.com/siddharthkhandelwal192/devcollab/security).
This is the project's intended private reporting channel.

Do not report vulnerabilities through public GitHub issues, discussions, pull
requests, or any other public channel. Do not publish exploit code, secrets,
personal data, or other sensitive details.

**Maintainer action:** Enable GitHub Private Vulnerability Reporting if the
Security page does not display the private **Report a vulnerability** option.

## What to include

Provide:

- A description of the vulnerability.
- Reproduction steps or a minimal proof of concept.
- The affected component, commit, branch, route, or event.
- The potential impact.
- A suggested mitigation, if available.
- Relevant configuration assumptions and sanitized supporting material.

Remove credentials, tokens, private room content, and personal data.

## Acknowledgement and updates

The project is maintainer-led. The maintainer aims to acknowledge a complete
report within seven days and provide periodic updates while investigation is
active. No resolution date is guaranteed.

Receipt does not imply confirmation. The maintainer will attempt to validate
the report, assess impact, coordinate a fix, and agree on a disclosure timeline
with the reporter.

## Responsible disclosure

Give the maintainer reasonable time to investigate and release mitigations
before publishing details. Do not access data that is not yours, disrupt
services, degrade availability, run denial-of-service tests, or target other
users. Stop testing if you encounter personal data, secrets, or evidence of
active compromise.

Public acknowledgement is considered only with the reporter's consent and
after remediation or an agreed disclosure date.

## Security-sensitive areas

The following areas require particular care:

- **Room access and WebSockets:** Room IDs are currently bearer-like
  identifiers. There is no authentication or authorization, and untrusted
  clients can submit room and Yjs event payloads.
- **Denial of service:** Connections, rooms, participant names, message rates,
  and Yjs document growth are not comprehensively bounded. In-memory state can
  exhaust CPU or memory.
- **Room isolation:** Changes to Socket.IO room membership and event routing
  must prevent cross-room reads, writes, awareness spoofing, and unauthorized
  joins.
- **Redis:** Redis is not implemented today. Any future integration must use
  authentication and encryption where appropriate, restrict network exposure,
  namespace room data, define retention, and handle untrusted serialized data.
- **User-supplied code execution:** Code execution is not implemented. Adding
  it would create a high-risk trust boundary and requires sandbox escape
  analysis, strict allowlists, timeouts, process and memory limits, output
  limits, and lifecycle cleanup.
- **Docker containers:** Docker is not used today. Future execution containers
  must not receive the Docker socket, host namespaces, privileged mode, extra
  capabilities, host secrets, or writable host mounts.
- **Network isolation:** Future sandboxes should default to no outbound or
  lateral network access and must not reach cloud metadata services, the
  application control plane, Redis, or other rooms.
- **Filesystem access:** Future sandboxes need ephemeral filesystems, strict
  size limits, non-root users, safe temporary-file handling, and no host path
  access.
- **Resource limits:** HTTP bodies, WebSocket payloads, connections per
  identity or room, room count, document size, execution time, processes,
  memory, disk, and output all need explicit limits before untrusted
  deployment.

This list is not a claim of complete coverage or security.
