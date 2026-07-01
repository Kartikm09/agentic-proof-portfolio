# Agentic Proof Portfolio Prototype

Local first prototype for a scroll-driven portfolio. It uses `data/evidence.json` as the proof source and does not require model access.

## Run

```bash
python3 -m http.server 8068
```

Open:

```text
http://127.0.0.1:8068/
```

## Agent-Tech Workflow

```mermaid
flowchart LR
  A["Problems Kartik works on"] --> B["Agent systems built"]
  B --> C["Evidence and tools used"]
  C --> D["Outputs generated"]
  D --> E["Verification and human approval"]
```

The scroll scenes follow this same path: Origin, Workflow, Trace Lab, Eval Room, Human Gate, Repo Wall, and Inspection.

## Checks

```bash
python3 -m json.tool data/evidence.json >/tmp/agentic-proof-evidence.pretty
node --check app.js
node --check qa-browser-check.cjs
```

Browser QA:

```bash
PORTFOLIO_QA_URL=http://127.0.0.1:8068/ node qa-browser-check.cjs
```

## Boundary

No GitHub, LinkedIn, deploy, client, revenue, user, ranking, or production claim is made outside the evidence dataset.

## Secrets

The prototype does not call Kimi/NVIDIA. If future server-side model access is added, use `NVIDIA_API_KEY` from environment only and keep fixture fallback for public repos.
