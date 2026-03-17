# Contributing

Thanks for wanting to make the benchmark less fake.

## Principles

- Prefer executable validators over prose judgments.
- Keep starter tasks deterministic.
- Add realistic clutter, but do it intentionally.
- A task should be runnable locally with no paid APIs.

## Repo layout

- `src/services/` — minimal self-hosted service clones
- `src/agents/` — baseline/reference agents
- `src/validators/` — executable task validators
- `data/tasks/` — task manifests
- `data/snapshots/` — initial world states
- `runs/` — benchmark outputs

## How to add a task

1. Create a snapshot at `data/snapshots/<task-id>.json`.
2. Add a manifest at `data/tasks/<task-id>.json`.
3. Add a validator in `src/validators/`.
4. Run `npm run check` and make sure the reference agent still passes what it should.

## Style

- Plain JavaScript, ESM, minimal dependencies.
- Keep service APIs boring and inspectable.
- If you need an LLM judge, explain why executable checks were insufficient.

## Pull requests

Open a PR with:
- what changed
- why the task/service is useful
- how determinism is maintained
- any known limitations
