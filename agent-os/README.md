# BECARIO Agent OS

The Agent Operating System is the shared foundation for BECARIO MEDIA's autonomous AI workers.

## What this first increment delivers
- A versioned registry of seven specialised worker roles.
- A machine-readable task contract with ownership, lifecycle, acceptance criteria, approvals, delegation and evidence.
- An autonomy and safety policy that enforces the CEO's €0 incremental budget.
- A rollout plan that starts with read-only Research and branch-only CTO pilots.

## What it does not claim
This foundation does **not** mean seven agents are already deployed. It does not create model runtimes, credentials, autonomous production execution, or external publishing. Those require a tested runtime and verified tool permissions.

## Current architecture
- **n8n:** workflow orchestration and existing integrations.
- **GitHub:** source of truth for versioned agent definitions and code.
- **Existing research tables:** initial source for market signals; not yet a general task database.
- **Becario HQ status API:** read-only public status surface; never expose task content, credentials or personal data.
- **Model runtime:** not selected. First inspect available local/free options and existing authorised connections; no paid API is permitted.

## Next engineering increments
1. Create an authenticated shared task store and audit trail in existing n8n resources.
2. Build a coordinator workflow that claims queued tasks, selects an agent from the registry and records each handoff.
3. Connect a Research pilot to public sources and verify completion against evidence.
4. Connect a CTO pilot to GitHub branch operations and tests.
5. Add agent-to-agent delegation and exception reporting.
6. Add CMO, CRO, CFO and COO tools only after their permission boundaries are tested.

See [agent registry](agents.json), [task contract](task-contract.schema.json), and [operating policy](policy.md).
