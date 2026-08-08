# EvidenceGuard Architecture Specification

EvidenceGuard is an enterprise compliance agent designed to evaluate messy policy documents against operational artifacts and meeting transcripts with zero tolerance for hallucinations.

## System Architecture Overview

```
 ┌─────────────────────────────────────────────────────────────┐
 │                      React + Vite UI                        │
 │  (Dashboard, Analyze Screen, Evidence Explorer, Citations)  │
 └──────────────────────────────┬──────────────────────────────┘
                                │ REST API / JSON
 ┌──────────────────────────────▼──────────────────────────────┐
 │                    Node / Express Backend                   │
 │                     (server.ts : 3000)                      │
 └──────┬───────────────────────────────────────────────┬──────┘
        │                                               │
 ┌──────▼────────────────────────┐            ┌─────────▼──────────────┐
 │    EvidenceAuditorAgent       │            │  Deterministic Demo    │
 │ (server/agents/AuditorAgent)  │            │     Fallback Mode      │
 └──────┬────────────────────────┘            └────────────────────────┘
        │
 ┌──────▼──────────────────────────────────────────────────────┐
 │            groundedComplianceAudit Custom Skill             │
 │         (10-Step Deterministic Audit Pipeline)              │
 └──────────────────────────────┬──────────────────────────────┘
                                │
 ┌──────────────────────────────▼──────────────────────────────┐
 │                 Gemini 3.6 Flash Engine                     │
 │          (Optional - Validated Grounded Prompt)             │
 └─────────────────────────────────────────────────────────────┘
```

## Key Technical Design Principles

1. **Hallucination Resistance & Citation Enforcement**:
   - Every claim is tied to exact verbatim quotes from supplied policy or transcript sources.
   - If evidence is absent, the agent strictly outputs: `"INSUFFICIENT EVIDENCE — I will not infer an answer."`

2. **Dual-Execution Engine**:
   - **Primary Engine**: Gemini 3.6 Flash model with strict structured output schema and rule system instructions.
   - **Fallback Engine**: Pure deterministic JavaScript skill (`groundedComplianceAudit.js`) running zero-dependency regex and string proximity parsing.
   - **Result**: The application operates 100% reliably in any environment, with or without a `GEMINI_API_KEY`.

3. **10-Step Pipeline Sequence**:
   - `normalize input` → `extract claims` → `identify requirements` → `retrieve evidence` → `compare` → `classify` → `cite` → `confidence` → `recommendation` → `verification`.

4. **Stateless Full-Stack Model**:
   - Lightweight Node/Express backend exposing `/api/audit`, `/api/demo`, and `/api/health`.
   - Single port 3000 binding for Cloud Run compatibility.


## Independent Grounding Validation
Gemini output is never accepted as truth. `server/skills/verifyGrounding.js` checks every supplied citation against the original source text and rejects unverifiable claims. Operational statements expressing intent (for example, 'should' or 'plan') are not treated as proof of enforcement.

## Scoring
The displayed Risk & Evidence Posture score is a prototype severity-weighted prioritization heuristic: CRITICAL = -40 and WARNING = -15 from a baseline of 100. It is not a regulatory certification.
