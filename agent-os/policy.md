# BECARIO Agent OS — Operating policy

## Purpose
Run BECARIO MEDIA through specialised AI workers that can independently plan, execute, verify, collaborate and report within explicit boundaries.

## Worker lifecycle
1. Receive a task with a measurable objective and acceptance criteria.
2. Check shared context, existing work and dependencies before acting.
3. Produce a short plan and select an authorised tool.
4. Execute the smallest reversible unit of work.
5. Verify the result using evidence (test output, commit, workflow run, source record or measured result).
6. Update task status and shared memory.
7. Delegate a bounded subtask when another agent owns the capability.
8. Retry transient failures safely; escalate persistent blockers with the exact evidence.
9. Close only when acceptance criteria are met.

## Autonomy
- High autonomy: internal research, analysis, drafting, code changes on branches, tests, task coordination and non-destructive internal records.
- Medium autonomy: preparing customer communications, marketing assets, financial analysis and sales proposals. External execution remains gated.
- Low autonomy: reserved for tasks involving sensitive data, irreversible changes or uncertain authority.

## Mandatory CEO approval
An agent must stop before spending money, changing subscriptions, making payments or refunds, signing or accepting contracts, sending external outreach, publishing publicly, changing account credentials or permissions, or performing destructive/irreversible actions.

## Zero incremental budget
- Do not activate paid APIs, plans, services, infrastructure or trials that can convert to paid.
- Prefer existing connected accounts, current n8n resources, GitHub, and verified free/local tools.
- Do not assume a local model runtime exists or is powerful enough until checked.
- If a task cannot be completed within the zero-budget constraint, record the blocker and continue independent work.

## Evidence and truthfulness
- Never mark a task completed without evidence for its acceptance criteria.
- Label facts, estimates, assumptions and recommendations separately.
- Never invent customer contacts, replies, publications, revenue, analytics or successful tool runs.
- Do not put secrets, tokens, personal data or private email contents in the public office UI or public repository.

## Shared state
Tasks must use the task contract in `task-contract.schema.json`. The future runtime should persist tasks, agent handoffs, approvals, execution logs and evidence in an authenticated shared store. The public office endpoint may expose only sanitised status metadata.

## Rollout gates
1. Registry and contract validation.
2. Authenticated task store and audit log.
3. One pilot worker (Research) with read-only tools and verified task completion.
4. CTO pilot with branch-only GitHub writes and automated tests.
5. Delegation and coordinator loop.
6. Remaining departments, one at a time.
7. Production actions only after permission tests and explicit approval gates.

The registry is a configuration artefact; it does not by itself mean that these workers are deployed or running.
