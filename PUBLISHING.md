# Publishing checklist

## Suggested GitHub repo name

- `mcp-foundry`

## Suggested description

Self-hosted benchmark starter for MCP-style tool-using agents with deterministic snapshots, traces, diffs, and executable validators.

## Before pushing

- [ ] Create GitHub repo under Jamie Gonzalez's account
- [ ] Push this directory as its own repository
- [ ] Enable Actions
- [ ] Add topics: `mcp`, `benchmark`, `agents`, `llm`, `tool-use`, `self-hosted`
- [ ] Add a short launch screenshot or sample run output to README
- [ ] Decide whether to keep `runs/` ignored entirely or commit a sample artifact bundle under `examples/`

## First follow-up issues to open

1. Add true MCP server transport layer
2. Add pass^k repeatability reporting
3. Add distractor-heavy retrieval tasks
4. Add Docker packaging
5. Add model-backed agent adapters
