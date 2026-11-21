# AGENTS.md

本仓库面向编码 agent 的说明。项目结构与现状见 [`README.md`](README.md)。

## Agent skills

### Issue tracker

Issues and specs live as GitHub issues in `1326091282/follow-car`, driven by the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Five canonical triage roles, each label string equal to its role name (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

multi-context: a root `GLOSSARY-MAP.md` points at one `GLOSSARY.md` per context. See `docs/agents/domain.md`.
