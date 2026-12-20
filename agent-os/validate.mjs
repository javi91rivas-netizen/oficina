import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const registry = JSON.parse(await readFile(new URL('./agents.json', import.meta.url), 'utf8'));
const schema = JSON.parse(await readFile(new URL('./task-contract.schema.json', import.meta.url), 'utf8'));
const policy = await readFile(new URL('./policy.md', import.meta.url), 'utf8');

assert.equal(registry.organisation, 'BECARIO MEDIA');
assert.equal(registry.budget_policy.incremental_eur, 0);
assert.equal(registry.budget_policy.paid_services, false);
assert.equal(registry.budget_policy.paid_api_calls, false);
assert.equal(registry.agents.length, 7, 'Expected CEO plus six specialised workers');

const ids = registry.agents.map(agent => agent.id);
assert.equal(new Set(ids).size, ids.length, 'Agent IDs must be unique');
assert.ok(ids.includes('ceo'), 'CEO coordinator must exist');

for (const agent of registry.agents) {
  assert.ok(agent.title && agent.department && agent.mission, `Incomplete agent: ${agent.id}`);
  assert.ok(Array.isArray(agent.responsibilities) && agent.responsibilities.length > 0);
  assert.ok(Array.isArray(agent.tools));
  assert.ok(Array.isArray(agent.approval_required));
  assert.ok(Array.isArray(agent.success_metrics) && agent.success_metrics.length > 0);
  if (agent.reports_to !== null) assert.ok(ids.includes(agent.reports_to), `Unknown manager for ${agent.id}`);
}

assert.equal(schema.title, 'BECARIO Agent OS Task');
assert.ok(schema.required.includes('acceptance_criteria'));
assert.ok(schema.properties.evidence, 'Evidence field must be defined');
assert.ok(schema.properties.status.enum.includes('blocked'));
assert.ok(schema.properties.status.enum.includes('completed'));
assert.match(policy, /Mandatory CEO approval/);
assert.match(policy, /Zero incremental budget/);
assert.ok(policy.includes('The registry is a configuration artefact'), 'Registry must clearly distinguish configuration from deployed workers');

console.log(`Agent OS foundation valid: ${registry.agents.length} roles, task contract and autonomy policy.`);
