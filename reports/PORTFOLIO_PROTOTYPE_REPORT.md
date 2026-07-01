# PORTFOLIO_PROTOTYPE_REPORT - 2026-06-24

## PORTFOLIO_PROTOTYPE

Local scroll-scene prototype:

```text
work/agentic-proof-portfolio-prototype/
```

Preview:

```text
http://127.0.0.1:8068/
```

The prototype uses `data/evidence.json` copied from the verified Evaluation Ops Lab package.

## AGENT_TECH_WORKFLOW

Narrative:

```text
Problems Kartik works on -> agent systems built -> evidence/tools used -> outputs generated -> verification and human approval.
```

Where it appears:

| Surface | Placement |
| --- | --- |
| Portfolio | `#workflow` scene with five workflow stages |
| README | Compact Mermaid workflow diagram plus run/boundary section |
| Visual cards | Reuses Evaluation Ops / Trace Lab / Human Review proof cards |
| LinkedIn Featured | Asset pack maps Evaluation Ops, Trace Lab, and Human Review cards |
| Posts | Public proof asset pack drafts explain proof stack, review gates, and repo factory |

## DESIGN_MANAGER

- Direction: mission-control proof map, not generic project gallery.
- Motion: canvas proof-map only; it reflects evidence rooms and remains nonblocking.
- Layout: scroll scenes reveal workflow stages before project evidence.
- Progress: fixed scroll meter and active scene state.
- Visual system: dark graphite, thin lines, cyan/green/amber proof accents.

## COPY_ENGINEER

- Tone: founder/operator, short and proof-led.
- H1: `Kartik Mishra builds AI workflow systems that show their work.`
- Core line: `Builds proof-backed AI evaluation and automation tools where outputs can be inspected, questioned, and safely reviewed by a human.`
- Boundary: no fake metrics, no production usage claim, no automatic-application claim.

## IMPLEMENTATION

- Static HTML/CSS/JS.
- Evidence-driven proof cards.
- Canvas proof map.
- Scroll scenes: Origin, Workflow, Trace Lab, Eval Room, Human Gate, Repo Wall, Inspection.
- No model/API call in browser.
- `.env.example` keeps Kimi/NVIDIA as env-only future wiring.

## TEST_AGENT

Expected checks:

- JSON validity.
- JS syntax.
- Desktop browser QA.
- Mobile browser QA.
- Reduced-motion browser QA.
- Canvas nonblank check.
- Image alt/load check.
- Horizontal overflow check.
- Claim/secret scan.

## RECHECK_AGENT

Current known gaps:

- Real photo not included.
- Domain/deploy target not selected.
- Public GitHub/LinkedIn actions not performed.
- Full Notion export not included.

Next pass:

1. Improve scene transitions and pinned progress indicator.
2. Add a compact workflow diagram to README and GitHub profile copy.
3. Package root-clean zip after QA passes.
