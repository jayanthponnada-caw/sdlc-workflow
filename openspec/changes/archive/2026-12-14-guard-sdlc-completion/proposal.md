# Guard SDLC completion

## Why

An agent can mistake a saved prompt for activation, a successful command for meeting its target, or local work for a closed session. The current snapshot can even say complete when its own preflight failed.

## What Changes

- Check the autonomous handoff, effective gate results and evidence before accepting progress.
- Keep incomplete work recoverable and prevent unsupported completion in both drivers.
- Verify the final checkpoint locally and keep all publishing authority with the user.

## Capabilities

### New Capabilities

- `session-completion` governs when a session can advance and claim completion.

### Modified Capabilities

None.

## Impact

The standalone checker, workflow instructions, templates and tests change. No new dependencies, remote calls or edits to prior records.
