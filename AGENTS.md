# EvidenceGuard Agents Specification

## Primary Agent: EvidenceAuditorAgent (`server/agents/EvidenceAuditorAgent.js`)

`EvidenceAuditorAgent` is the core compliance auditor responsible for analyzing policy documents and operational evidence.

### Agent Behavioral Rules (Strict Guidelines):
1. **Never invent evidence**: Every assertion must be grounded in provided text.
2. **Every factual claim requires evidence**: Unsubstantiated claims are rejected.
3. **Prefer exact source passages**: Citations must copy exact verbatim phrases.
4. **Refuse unsupported claims**: Unsupported user queries must trigger: `"INSUFFICIENT EVIDENCE — I will not infer an answer."`
5. **Separate facts from interpretations**: Clear line between factual quotes and analysis.
6. **Recommendations are not source facts**: Recommendations are marked as actionable advice, not policy facts.
7. **Preserve source and location**: Maintain document name and line/clause references.
8. **Confidence must reflect evidence quality**: Direct verbatim matches receive `HIGH` confidence; indirect matches receive `MEDIUM`/`LOW`.

### Model Configuration
- Model: `gemini-3.6-flash`
- Temperature: 0.1 (low temperature for deterministic consistency)
- Response Format: `application/json` with schema validation
