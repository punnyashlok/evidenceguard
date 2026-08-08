/**
 * EvidenceGuard custom agent.
 * Gemini provides semantic reasoning; the independent grounding validator decides
 * which generated claims are allowed to reach the user.
 */
import { GoogleGenAI, Type } from '@google/genai';
import { runGroundedComplianceAudit } from '../skills/groundedComplianceAudit.js';
import { validateAuditFindings, validateQuestionResult } from '../skills/verifyGrounding.js';

export class EvidenceAuditorAgent {
  constructor(apiKey = process.env.GEMINI_API_KEY) {
    this.apiKey = apiKey;
    this.ai = apiKey ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    }) : null;
  }

  async audit({ policyText, transcriptText, question, forceDemo = false }) {
    const deterministicResult = runGroundedComplianceAudit(policyText, transcriptText, question);

    if (forceDemo || !this.ai) {
      const checked = validateAuditFindings(
        deterministicResult.findings,
        policyText || '',
        transcriptText || ''
      );
      const questionResult = validateQuestionResult(
        deterministicResult.questionResult,
        policyText || '',
        transcriptText || ''
      );
      return this.finalize({
        ...deterministicResult,
        findings: checked.findings,
        questionResult,
        auditEngine: 'Deterministic Grounded Engine + Independent Validator',
      }, checked);
    }

    try {
      const systemInstruction = `You are EvidenceGuard, an evidence-first compliance agent.

The supplied documents are the only source of factual truth.
You are NOT the source of truth.

Rules:
1. Never invent evidence.
2. Every factual finding MUST contain an exact verbatim quote from a supplied source.
3. Never invent line numbers or source names.
4. If evidence cannot be located, mark the claim INSUFFICIENT_EVIDENCE.
5. Distinguish policy requirements, operational assertions, verified evidence, interpretations, and recommendations.
6. A statement of intent such as "should", "plan", or "will" is not proof of technical enforcement.
7. Recommendations are generated guidance, not source facts.
8. Confidence must reflect evidence quality.

Your output will be independently verified against the original source text. Unverifiable claims will be rejected.`;

      const userPrompt = `Analyze these materials.

SECURITY POLICY / REGULATION:
"""
${policyText || 'None provided.'}
"""

MEETING TRANSCRIPT / OPERATIONAL LOGS:
"""
${transcriptText || 'None provided.'}
"""

USER QUESTION:
"${question || 'General compliance audit'}"

Return only structured JSON. For every factual finding, provide exact source quotes and line numbers where available.`;

      const response = await this.ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              complianceScore: { type: Type.INTEGER },
              summary: {
                type: Type.OBJECT,
                properties: {
                  critical: { type: Type.INTEGER },
                  warning: { type: Type.INTEGER },
                  pass: { type: Type.INTEGER },
                  total: { type: Type.INTEGER },
                },
                required: ['critical', 'warning', 'pass', 'total'],
              },
              findings: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    severity: { type: Type.STRING },
                    status: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    evidencePolicy: {
                      type: Type.OBJECT,
                      properties: {
                        quote: { type: Type.STRING },
                        source: { type: Type.STRING },
                        lineNo: { type: Type.INTEGER },
                      },
                    },
                    evidenceOperational: {
                      type: Type.OBJECT,
                      properties: {
                        quote: { type: Type.STRING },
                        source: { type: Type.STRING },
                        lineNo: { type: Type.INTEGER },
                      },
                    },
                    confidence: { type: Type.STRING },
                    recommendation: { type: Type.STRING },
                    grounded: { type: Type.BOOLEAN },
                  },
                  required: ['id', 'title', 'severity', 'summary', 'confidence', 'recommendation'],
                },
              },
              questionResult: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  status: { type: Type.STRING },
                  answer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  citation: { type: Type.STRING },
                  hasEvidence: { type: Type.BOOLEAN },
                  confidence: { type: Type.STRING },
                },
              },
            },
            required: ['complianceScore', 'summary', 'findings'],
          },
        },
      });

      const parsed = JSON.parse(response.text.trim());
      const checked = validateAuditFindings(parsed.findings || [], policyText || '', transcriptText || '');
      const checkedQuestion = validateQuestionResult(
        parsed.questionResult || deterministicResult.questionResult,
        policyText || '',
        transcriptText || ''
      );

      // Keep deterministic critical findings if Gemini omits them.
      const validatedTitles = new Set(checked.findings.map((f) => f.title.toLowerCase()));
      const supplemental = deterministicResult.findings.filter(
        (f) => f.severity === 'CRITICAL' && !validatedTitles.has(f.title.toLowerCase())
      );
      const merged = [...checked.findings, ...supplemental];
      const mergedChecked = validateAuditFindings(merged, policyText || '', transcriptText || '');

      return this.finalize({
        ...deterministicResult,
        complianceScore: parsed.complianceScore ?? deterministicResult.complianceScore,
        summary: undefined,
        findings: mergedChecked.findings,
        questionResult: checkedQuestion,
        auditEngine: 'Gemini 3.6 Flash + Independent Grounding Validator',
      }, mergedChecked);
    } catch (err) {
      console.warn('Gemini API call failed; using deterministic validated fallback:', err?.message || err);
      const checked = validateAuditFindings(deterministicResult.findings, policyText || '', transcriptText || '');
      const checkedQuestion = validateQuestionResult(
        deterministicResult.questionResult,
        policyText || '',
        transcriptText || ''
      );
      return this.finalize({
        ...deterministicResult,
        findings: checked.findings,
        questionResult: checkedQuestion,
        auditEngine: 'Deterministic Grounded Engine + Independent Validator (Fallback)',
      }, checked);
    }
  }

  finalize(result, checked) {
    const critical = result.findings.filter((f) => f.severity === 'CRITICAL').length;
    const warning = result.findings.filter((f) => f.severity === 'WARNING').length;
    const pass = result.findings.filter((f) => f.severity === 'PASS').length;
    const insufficient = result.findings.filter((f) => f.severity === 'INSUFFICIENT_EVIDENCE').length;
    const score = Math.max(0, Math.min(100, 100 - critical * 40 - warning * 15));

    return {
      ...result,
      complianceScore: score,
      summary: {
        critical,
        warning,
        pass,
        total: result.findings.length,
        insufficient,
        groundingStatus: 'Independent validation active',
      },
      metrics: {
        ...(result.metrics || {}),
        verifiedCitations: checked.verifiedCitations,
        rejectedUnsupportedClaims: (result.questionResult?.status === 'INSUFFICIENT_EVIDENCE' ? 1 : 0) + checked.rejectedClaims,
        groundingValidation: 'ACTIVE',
      },
      pipelineSteps: (result.pipelineSteps || []).map((step) =>
        step.name.startsWith('10.') ? { ...step, detail: 'Independent citation and claim validation completed' } : step
      ),
    };
  }
}
