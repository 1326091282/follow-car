# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

**Layout: multi-context.** Chosen during `/setup-matt-pocock-skills` (2026-11-21). A root `GLOSSARY-MAP.md` points at one `GLOSSARY.md` per context.

Neither `GLOSSARY-MAP.md` nor any per-context `GLOSSARY.md` exists yet, and that is deliberate: they are created lazily, the first time a real term or decision gets resolved (`/domain-modeling`, reached via `/grill-with-docs` and `/improve-codebase-architecture`). The root map is written at that moment and then points at the context glossaries; it is the entry point that makes this layout navigable.

## Before exploring, read these

- **`GLOSSARY-MAP.md`** at the repo root if it exists: it points at one `GLOSSARY.md` per context. Read each one relevant to the topic.
- **`GLOSSARY.md`** at the repo root, if it exists (single-context repos, or top-level terms).
- **`docs/adr/`**: read ADRs that touch the area you're about to work in. In this multi-context repo, also check `<context>/docs/adr/` for context-scoped decisions once the contexts exist.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront.

## File structure

Multi-context repo (this repo; `GLOSSARY-MAP.md` at the root is the marker):

```
/
├── GLOSSARY-MAP.md
├── docs/adr/                          ← system-wide decisions
└── <context>/
    ├── GLOSSARY.md
    └── docs/adr/                      ← context-specific decisions
```

Contexts are not fixed yet. The repo currently holds docs and scripts only; the root map is what will name them once the car's software and hardware material land.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in the relevant `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_
