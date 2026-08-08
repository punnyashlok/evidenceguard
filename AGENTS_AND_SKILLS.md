# EvidenceGuard Custom Agents and Skills

## Custom Agent
- **File**: `server/agents/EvidenceAuditorAgent.js`
- **Class**: `EvidenceAuditorAgent`
- **Capabilities**:
  - Full compliance audit execution against Policy and Operational Transcripts.
  - Natural Language Grounded QA answering.
  - Automatic fallback to deterministic skill engine when `GEMINI_API_KEY` is unavailable or on network errors.

## Custom Skill
- **File**: `server/skills/groundedComplianceAudit.js`
- **Pipeline Function**: `runGroundedComplianceAudit(policyText, transcriptText, question)`
- **Pipeline Steps**:
  1. `normalize input`: Text cleaning, line numbering, structure parsing.
  2. `extract claims`: Extract speaker dialogue or operational actions from transcripts.
  3. `identify requirements`: Identify normative mandates (`must`, `shall`, `required`, retention periods).
  4. `retrieve evidence`: Key term proximity and semantic alignment.
  5. `compare`: Align operational claims directly against normative constraints.
  6. `classify`: Categorize into `CRITICAL`, `WARNING`, `PASS`, or `INSUFFICIENT_EVIDENCE`.
  7. `cite`: Attach exact line-level quotes.
  8. `confidence`: Compute evidence quality score (`HIGH`, `MEDIUM`, `LOW`).
  9. `recommendation`: Formulate remediation action items.
  10. `verification`: Ensure zero hallucinated facts or ungrounded statements.
