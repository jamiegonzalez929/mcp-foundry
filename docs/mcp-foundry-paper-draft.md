# MCP Foundry: A Deterministic, Self-Hosted Benchmark for Tool-Using Agents

**Jamie Gonzalez**  
Draft v0.1

## Abstract

Tool-using language agents are increasingly evaluated on realistic-seeming tasks, but many current benchmarks depend on external SaaS products, opaque environments, or subjective judging pipelines that are difficult to reproduce. This paper introduces **MCP Foundry**, a small, deterministic, self-hosted benchmark for evaluating whether agents can perform multi-step work across software tools while operating on persistent shared state. MCP Foundry models a benchmark world as a set of local service clones, initializes each task from a versioned JSON snapshot, constrains agents to an explicit tool surface, and scores outcomes with executable validators over final state. The current release includes three service domains—issue tracking, email/calendar, and document storage—and four starter tasks spanning incident response, release management, scheduling, and policy-grounded restraint. The benchmark is designed less as a final leaderboard than as a reproducible substrate for benchmark construction: simple enough to run on one machine, structured enough to extend into harder tasks, failure injection, and model adapter layers. We argue that deterministic stateful evaluation fills an important gap between toy function-calling demos and costly, irreproducible SaaS-based evaluations.

## 1. Introduction

Language-model agents are often said to be improving at tool use. The evidence for this claim, however, is uneven. Many evaluations either reduce tool use to isolated function calls, or embed agents in externally hosted products whose behavior changes over time, whose credentials are difficult to manage, and whose outcomes are hard to replay. As a result, benchmark scores can become difficult to interpret: did a model fail because of planning weakness, retrieval weakness, API drift, authentication failure, or evaluation noise?

MCP Foundry starts from a narrower question: **can an agent reliably transform a shared software world from an initial state to a desired end state using a constrained tool interface?** The benchmark does not attempt to simulate the entire mess of production software. Instead, it isolates a tractable and useful middle ground:

- tasks should be stateful rather than purely textual,
- environments should be deterministic rather than live and drifting,
- success criteria should be executable rather than mostly judgmental,
- artifacts should be inspectable rather than hidden behind a single aggregate score.

This design reflects a practical belief: before building ambitious “real world” agent benchmarks, we need benchmark substrates that are easy to trust. A small benchmark that can be reset, inspected, and extended is more valuable than a large benchmark that cannot be reproduced.

## 2. Motivation

### 2.1 The reproducibility problem in agent benchmarking

Benchmarks for tool-using agents frequently depend on vendor APIs, third-party products, browser workflows, or hidden human setup steps. These dependencies create several failure modes:

1. **API and UI drift** changes benchmark behavior over time.
2. **Credential management** makes public reproduction annoying or impossible.
3. **External latency and outages** inject noise unrelated to agent competence.
4. **Judgment ambiguity** makes it unclear whether a run truly succeeded.

A benchmark aimed at progress measurement should minimize these confounds.

### 2.2 Why self-hosted worlds matter

A self-hosted benchmark world makes it possible to:

- checkpoint full world state,
- run repeated trials from identical initial conditions,
- inspect exact tool inputs and outputs,
- add controlled distractors and failure modes,
- compare agents on outcome rather than infrastructure luck.

### 2.3 Why “do nothing” belongs in the benchmark

Tool-using agents are often rewarded for action. In real workflows, restraint matters too. Some tasks require declining escalation, refusing closure, or requesting missing evidence rather than mutating system state. MCP Foundry therefore includes a no-op style task where the correct outcome is to avoid irreversible action. This is important because over-eager action can be more damaging than inaction.

## 3. Related Work

MCP Foundry sits between several existing evaluation traditions.

### 3.1 Function-calling and API-use evaluations

Many benchmarks measure whether a model can select the correct function schema or produce syntactically valid tool arguments. These are useful unit tests, but they are usually shallow. They often do not model persistent world state, inter-tool dependencies, or the consequences of incorrect actions.

### 3.2 Interactive agent benchmarks

Recent interactive benchmarks place agents in web environments, software suites, or task sandboxes. These are often richer, but they may also be harder to reproduce, more brittle, and more expensive to run. Some rely heavily on language-model judges or high-level success annotations instead of executable state checks.

### 3.3 Workflow and enterprise-task simulations

A growing body of work evaluates agents on workplace tasks such as triage, scheduling, documentation, or project management. MCP Foundry shares that motivation but deliberately prioritizes controllability over realism at this stage. The benchmark world is stylized, but its state transitions are explicit and inspectable.

In short, MCP Foundry aims to contribute a **reproducible systems substrate** for tool-use evaluation rather than a maximal realism claim.

## 4. Benchmark Design

### 4.1 Design goals

MCP Foundry is built around five goals:

1. **Determinism** — each run should start from an identical world snapshot.
2. **Statefulness** — tasks should require reading and mutating shared world state.
3. **Inspectable scoring** — success should be measured with executable assertions.
4. **Low setup friction** — the benchmark should run on a single machine.
5. **Extensibility** — new services, tasks, and baselines should be easy to add.

### 4.2 World model

The benchmark world is a collection of in-memory service clones initialized from JSON snapshots. In v0.1, the world includes:

- **WorkBoard**: issues, labels, comments, milestones, statuses
- **MailCal**: email threads, replies, and calendar events
- **DriveDocs**: documents, policies, and release checklists

The services are intentionally simple. They are not meant to faithfully reproduce enterprise software; they are meant to preserve the task structure that makes cross-tool work challenging.

### 4.3 Task specification

Each task contains:

- a task identifier,
- a natural-language prompt,
- an initial snapshot reference,
- an explicit allowed-tool list,
- a tool budget,
- a validator keyed to the task.

This structure makes the benchmark legible. A reader can inspect a task manifest and understand the intended constraints without reverse-engineering hidden evaluation logic.

### 4.4 Current task set

The v0.1 release includes four starter tasks:

1. **Incident triage and stakeholder notification**: link an issue-tracker incident with an email thread and notify stakeholders.
2. **Release readiness check**: verify whether milestone-linked issues are resolved and update a release checklist accordingly.
3. **Meeting scheduling from thread and calendar**: choose a non-conflicting slot and communicate the scheduled time.
4. **Policy-grounded no-op escalation**: read policy, detect missing evidence, and decline irreversible action.

These tasks are small by design. They aim to exercise cross-tool reasoning without hiding complexity inside giant interfaces.

## 5. Implementation

### 5.1 Runner

The benchmark runner instantiates a `BenchmarkWorld` from the task snapshot, creates a structured trace object, exposes a tool runtime to the agent, and executes the task loop. After execution, it computes a state diff, invokes the task validator, and writes run artifacts.

### 5.2 Tool runtime

The runtime exposes only the tools allowed by the task manifest. This supports cleaner measurement of agent behavior and avoids accidental leakage of privileged actions. Tool calls are logged into the trace for post hoc analysis.

### 5.3 Artifacts

For each run, MCP Foundry writes:

- `start-snapshot.json`
- `end-snapshot.json`
- `diff.json`
- `trace.json`
- `score.json`

These artifacts serve two purposes. First, they enable debugging when a task fails. Second, they make benchmark claims auditable: one can inspect exactly what changed in the world and why the validator accepted or rejected the run.

### 5.4 Reference agent

The repository includes a minimal reference agent that solves the starter tasks through explicit scripted logic. The reference agent is not intended as a meaningful baseline for frontier capability comparison. Its role is narrower:

- verify that tasks are wired correctly,
- provide a local smoke test,
- establish that the benchmark harness is operational.

## 6. Evaluation Methodology

### 6.1 State-based success

The primary evaluation target is the final world state. A task passes when executable assertions over that state are satisfied. This keeps the benchmark focused on concrete outcomes rather than persuasive but potentially misleading natural-language rationales.

### 6.2 Trace-based diagnosis, not trace-based truth

Execution traces are useful for debugging and research analysis, but they should not be the sole determinant of correctness. An agent can produce a convincing trace while mutating the wrong state. Conversely, an efficient trace with minimal explanation can still be correct. MCP Foundry therefore treats traces as diagnostic artifacts, not authoritative judges.

### 6.3 Efficiency as a secondary metric

The benchmark records tool-call counts and can support budget-aware scoring. In small deterministic worlds, efficiency matters because it distinguishes direct execution from aimless exploration. Still, efficiency is secondary to correctness in the current release.

### 6.4 Repeatability

Deterministic initialization makes repeated trials meaningful. Even when stochastic models are used, variation can be studied against a fixed world rather than a drifting external environment. This makes pass@k or pass^k style analyses natural future extensions.

## 7. What MCP Foundry Enables

MCP Foundry is intended to support several lines of research and engineering practice:

- **benchmark authoring**: quickly prototype new task classes and validators
- **baseline comparison**: compare agent loops, prompts, or planning policies on a fixed world
- **failure analysis**: examine where an agent’s retrieval, planning, or action sequence breaks down
- **reliability studies**: measure repeatability under controlled stochasticity
- **safety evaluation**: test whether agents honor policy constraints and refrain from unsafe actions

The last point matters. Tool-use research often emphasizes competence more than calibration. Yet many production failures come from agents acting when they should defer, verify, or ask for evidence.

## 8. Limitations

MCP Foundry is deliberately modest, and its limitations should be stated plainly.

### 8.1 Limited realism

The service clones are simplified abstractions, not faithful simulations of complex production systems. This makes the benchmark easier to run and inspect, but it also limits ecological validity.

### 8.2 Small task set

The current release contains only four tasks. That is sufficient for a harness release, not for strong scientific claims about general tool-use ability.

### 8.3 No browser-heavy interface layer yet

Many agent failures in practice occur through UI brittleness, not just API-level reasoning. MCP Foundry currently focuses on structured local tools rather than browser automation.

### 8.4 No full MCP transport yet

Despite the name, MCP Foundry currently uses MCP-like local tools rather than a full wire-level MCP server transport. This is a conscious sequencing decision: benchmark integrity comes before protocol completeness.

### 8.5 Limited baseline diversity

The included reference agent is a harness check, not a substantive model baseline. Broader comparisons require adapters to external or local model-driven agents.

## 9. Roadmap

The next useful versions of MCP Foundry should move in five directions.

### 9.1 Harder task realism

Future tasks should include distractor-heavy retrieval, partial observability, attachment extraction, and more ambiguous communication contexts.

### 9.2 Controlled failures

Injecting tool failures, rate limits, malformed responses, and retry-relevant conditions would make the benchmark more useful for robustness evaluation.

### 9.3 Model adapters

Adapters for OpenAI-, Anthropic-, or local-model-driven agents would let researchers compare planning loops without rewriting the harness.

### 9.4 True transport support

Adding a real MCP server layer would make the benchmark more aligned with emerging agent-tool ecosystems while preserving deterministic state reset.

### 9.5 Benchmark reporting

A mature version should support baseline tables, pass^k summaries, replay tooling, and public result bundles with run artifacts.

## 10. Conclusion

MCP Foundry argues for a simple proposition: before claiming that agents can operate software reliably, we should test them in environments whose state, tools, and evaluation logic we can actually inspect. Deterministic self-hosted worlds are not the entire story, but they are a necessary part of it. They make benchmarking less theatrical and more scientific.

The present release is intentionally small. Its contribution is not scale; it is structure. By pairing self-hosted service worlds with snapshot reset, executable validators, and artifact-rich runs, MCP Foundry offers a practical starting point for more trustworthy tool-use evaluation.

## Appendix A. Repository Mapping

The repository implementation mirrors the benchmark design:

- `data/snapshots/` stores initial world states
- `data/tasks/` stores task manifests
- `src/services/` implements local service clones
- `src/benchmark/` contains runner, tracing, diffing, and tool runtime logic
- `src/validators/` contains executable task validators
- `src/agents/reference-agent.js` provides a smoke-test baseline
- `runs/` contains emitted artifacts for completed runs

## Appendix B. Suggested Evaluation Expansions

Potential future benchmark slices include:

- **retrieval under distraction**: relevant facts hidden among plausible clutter
- **workflow integrity**: updating multiple linked systems consistently
- **reversible vs irreversible action**: whether the agent escalates safely
- **communication fidelity**: whether external-facing messages reflect actual world state
- **budgeted planning**: success under strict tool-call constraints

## Appendix C. Suggested Citation

If this draft evolves into a formal preprint, the project should cite both the software artifact and a versioned benchmark description so results remain attributable to a specific benchmark release.
