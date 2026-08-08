# EvidenceGuard 🛡️

**Track**: Knowledge and Compliance Agents  
**Hackathon MVP Application**

EvidenceGuard analyzes messy policies, documents, and meeting transcripts and produces grounded compliance findings with exact evidence citations and hallucination resistance.

---

## Key Differentiator: Hallucination Resistance
EVERY factual finding contains source + exact evidence quotes.
If the supplied material does not contain enough evidence, EvidenceGuard explicitly returns:
> **"INSUFFICIENT EVIDENCE — I will not infer an answer."**

---

## Features
- 📊 **Executive Compliance Dashboard**: Real-time compliance score, finding summary cards, and risk breakdown.
- 🔍 **Grounded Analyze Screen**: Upload or paste Security Policies, Regulations, and Operational Transcripts.
- ⚡ **Demo Mode**: One-click demo data loading demonstrating data retention policy conflicts.
- 🛡️ **Grounding Safeguard QA**: Test questions like *"Does the policy require password rotation every 180 days?"* to witness the `"INSUFFICIENT EVIDENCE"` safeguard in action.
- 📂 **Evidence Explorer**: Interactive document view with line-by-line citation highlighting.
- ⚙️ **10-Step Skill Pipeline**: Full transparency into step-by-step audit operations.

---

## Quick Start & Installation

### Local Development
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
npm start
```

---

## Architecture & Technical Stack
- **Frontend**: React 19, Vite 6, Tailwind CSS v4, Lucide Icons, Motion.
- **Backend**: Express on Node.js.
- **Agent**: `EvidenceAuditorAgent` (`server/agents/EvidenceAuditorAgent.js`).
- **Skill**: `groundedComplianceAudit` (`server/skills/groundedComplianceAudit.js`).
- **AI Model**: Gemini 3.6 Flash via `@google/genai` (with deterministic zero-dependency fallback).
