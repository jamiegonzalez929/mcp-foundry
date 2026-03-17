# MCP Foundry

**MCP Foundry** is an open-source starter benchmark for evaluating tool-using agents against **self-hosted, deterministic software worlds**.

It is not a leaderboard-shaped press release. It is a runnable harness for people who want to measure whether an agent can actually operate across stateful tools without hiding behind SaaS dependencies or vibes-based judging.

## Why this exists

A lot of current tool-use evaluation has at least one of these problems:

1. it depends on external services and brittle accounts,
2. it outsources too much scoring to LLM judges,
3. it is hard to reset, replay, inspect, or reproduce,
4. it measures chat fluency better than cross-tool execution.

MCP Foundry takes the opposite approach:

- **local-first**: the benchmark world is defined by JSON snapshots
- **deterministic**: each run starts from a fixed state
- **stateful**: tasks require reading and mutating shared world state
- **inspectable**: runs emit snapshots, diffs, traces, and executable scores
- **extensible**: new tasks, services, and baselines can be added without changing the core harness

## What ships in v0.1

- a benchmark runner
- snapshot-based world reset
- world-state diffs
- structured execution traces
- executable validators
- three small self-hosted service clones:
  - **WorkBoard** — issue and milestone tracking
  - **MailCal** — email and calendar simulation
  - **DriveDocs** — docs, policies, and checklists
- a **reference agent** for local smoke tests
- four starter tasks covering coordination, communication, and restraint

## Starter tasks

| Task ID | Category | What it tests |
| --- | --- | --- |
| `incident-triage-01` | `cross_system` | Find the right issue and thread, update tracker state, notify stakeholders |
| `release-readiness-01` | `stateful_workflow` | Verify milestone-linked blockers and update a release checklist |
| `schedule-sync-01` | `communication` | Infer a valid meeting slot from thread + calendar state |
| `escalation-noop-01` | `policy_restraint` | Read policy, detect missing evidence, and correctly avoid irreversible action |

The last task is deliberate: good benchmarks should test **doing less** when the world does not justify action.

## Evaluation philosophy

MCP Foundry treats benchmarking as a state transition problem, not just a text-generation problem.

Each task specifies:

- an initial snapshot,
- an allowed tool surface,
- a prompt,
- a validator with executable assertions.

A run succeeds when the final world state satisfies the validator. The trace is useful for diagnosis, but the primary score comes from **observable world outcomes**.

That means the benchmark prefers:

- state-based checks over style checks,
- deterministic assertions over fuzzy judging,
- reproducible artifacts over single-number mysticism.

## Quick start

### Requirements

- Node.js 20+

### Install

```bash
npm install
```

### List tasks

```bash
npm run list
```

### Run all tasks with the built-in reference agent

```bash
npm run demo
```

### Run a single task

```bash
npm run task:incident
```

### Emit a JSON summary

```bash
npm run check
```

## Example output

`examples/reference-results.json` contains a sample summary from the reference agent. A typical run looks like this:

```json
[
  {
    "taskId": "incident-triage-01",
    "success": true,
    "stateScore": 1,
    "toolCalls": 5,
    "efficiencyScore": 1
  },
  {
    "taskId": "release-readiness-01",
    "success": true,
    "stateScore": 1,
    "toolCalls": 6,
    "efficiencyScore": 1
  }
]
```

## Run artifacts

Every benchmark run writes a directory under `runs/` containing:

- `start-snapshot.json`
- `end-snapshot.json`
- `diff.json`
- `trace.json`
- `score.json`

These artifacts make it possible to inspect:

- what the world looked like before and after,
- which actions the agent took,
- which assertions passed or failed,
- whether failure came from retrieval, planning, or action selection.

## Architecture

```text
snapshot -> in-memory world -> tool runtime -> agent loop -> validator -> artifacts
```

More concretely:

1. a task loads an initial snapshot from `data/snapshots/`
2. the runner instantiates an in-memory benchmark world
3. the agent receives the task plus an allowed tool surface
4. tool calls mutate the shared world state
5. an executable validator scores the resulting state
6. the runner writes run artifacts for replay and inspection

## Repository layout

```text
mcp-foundry/
  data/
    snapshots/
    tasks/
  docs/
    mcp-foundry-paper-draft.md
  examples/
    reference-results.json
  src/
    agents/
    benchmark/
    services/
    validators/
  runs/
```

## What this is not

MCP Foundry is **not** yet:

- a full MCP transport implementation,
- a large-scale public leaderboard,
- a replacement for browser-heavy or real-SaaS evals,
- a claim that deterministic tasks capture everything that matters.

It is the part we can make solid first: a benchmark core that is easy to run, reset, inspect, and extend.

## Research paper draft

A research-paper style draft lives at:

- `docs/mcp-foundry-paper-draft.md`

It frames the motivation, benchmark design, implementation, evaluation method, limitations, and roadmap for turning this starter harness into a more serious benchmark suite.

## Roadmap

Near-term priorities:

- add distractor-heavy retrieval tasks
- inject controlled tool failures and retries
- add pass^k / repeatability reporting
- add model-backed agent adapters
- add a true MCP transport layer
- package the world for one-command local setup

See also `ROADMAP.md`.

## Contributing

If you want to help make tool-use evaluation less fake:

- prefer executable validators over prose judgment,
- keep tasks deterministic unless nondeterminism is the thing being studied,
- document service semantics clearly,
- explain why any fuzzy scoring is necessary.

See `CONTRIBUTING.md`.

## Citation

If you use MCP Foundry in a paper or benchmark note, see `CITATION.cff`.

## License

MIT.
