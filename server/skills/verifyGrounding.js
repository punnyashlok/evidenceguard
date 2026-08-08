/**
 * Independent grounding validator.
 * Gemini is never treated as the source of truth: every citation must be found
 * verbatim in the supplied source material before a claim is accepted.
 */

function normalize(value = '') {
  return String(value).trim().replace(/\s+/g, ' ').toLowerCase();
}

export function verifyCitation(citation, sourceText, expectedSource) {
  if (!citation?.quote || !sourceText) {
    return { valid: false, reason: 'Missing quote or source text.' };
  }

  if (citation.source && expectedSource && citation.source !== expectedSource) {
    return { valid: false, reason: `Citation source mismatch: expected ${expectedSource}.` };
  }

  const lines = String(sourceText).split(/\r?\n/);
  const quote = normalize(citation.quote);
  const exactMatch = lines.some((line) => normalize(line).includes(quote));

  if (!exactMatch) {
    return { valid: false, reason: 'Quoted evidence was not found verbatim in the supplied source.' };
  }

  if (citation.lineNo != null) {
    const line = lines[citation.lineNo - 1];
    if (!line || !normalize(line).includes(quote)) {
      return { valid: false, reason: 'Citation line number does not contain the quoted evidence.' };
    }
  }

  return { valid: true, reason: 'Exact evidence verified.' };
}

export function validateFinding(finding, policyText, transcriptText) {
  const policy = finding.evidencePolicy
    ? verifyCitation(finding.evidencePolicy, policyText, 'Security Policy')
    : { valid: false, reason: 'No policy evidence supplied.' };

  const operational = finding.evidenceOperational
    ? verifyCitation(finding.evidenceOperational, transcriptText, 'Meeting Transcript')
    : { valid: false, reason: 'No operational evidence supplied.' };

  const hasAnyValidEvidence = policy.valid || operational.valid;

  // Compliance claims based on operational intent are not proof of actual enforcement.
  const operationalAssertion = finding.evidenceOperational?.quote
    ? /\b(should|ought|expect|plan|will|intend|supposed to)\b/i.test(finding.evidenceOperational.quote)
    : false;

  let normalized = {
    ...finding,
    grounded: hasAnyValidEvidence,
    verification: {
      policy: policy,
      operational: operational,
      status: hasAnyValidEvidence ? 'VERIFIED' : 'REJECTED',
    },
  };

  if (normalized.severity === 'PASS' && operationalAssertion) {
    normalized = {
      ...normalized,
      severity: 'WARNING',
      status: 'EVIDENCE_INCONCLUSIVE',
      title: normalized.title.includes('MFA')
        ? 'MFA Compliance Evidence Inconclusive'
        : normalized.title,
      summary: normalized.title.includes('MFA')
        ? 'The policy requires MFA, but the supplied operational statement expresses an expectation rather than proving technical enforcement.'
        : normalized.summary,
      recommendation: 'Verify actual enforcement using system or audit logs rather than relying on an operational assertion.',
      confidence: policy.valid && operational.valid ? 'HIGH' : 'MEDIUM',
    };
  }

  if (!hasAnyValidEvidence) {
    normalized = {
      ...normalized,
      severity: 'INSUFFICIENT_EVIDENCE',
      status: 'REJECTED',
      grounded: false,
      summary: 'The generated finding could not be grounded in the supplied source material and was rejected.',
      recommendation: 'Provide source evidence before treating this claim as a compliance finding.',
    };
  }

  return normalized;
}

export function validateQuestionResult(questionResult, policyText, transcriptText) {
  if (!questionResult) return null;

  if (questionResult.status === 'INSUFFICIENT_EVIDENCE' || questionResult.hasEvidence === false) {
    return {
      ...questionResult,
      hasEvidence: false,
      status: 'INSUFFICIENT_EVIDENCE',
      answer: 'INSUFFICIENT EVIDENCE — I will not infer an answer.',
      verification: { status: 'REFUSED_UNSUPPORTED_CLAIM' },
    };
  }

  const citation = questionResult.citation
    ? { quote: questionResult.citation, source: 'Security Policy' }
    : null;
  const check = citation ? verifyCitation(citation, policyText, 'Security Policy') : { valid: false, reason: 'No citation supplied.' };

  if (!check.valid) {
    return {
      ...questionResult,
      status: 'INSUFFICIENT_EVIDENCE',
      hasEvidence: false,
      answer: 'INSUFFICIENT EVIDENCE — I will not infer an answer.',
      explanation: `The model produced an answer, but its supporting evidence could not be independently verified. ${check.reason}`,
      verification: { status: 'REJECTED_UNVERIFIED_CITATION', reason: check.reason },
    };
  }

  return {
    ...questionResult,
    verification: { status: 'VERIFIED', reason: check.reason },
  };
}

export function validateAuditFindings(findings = [], policyText = '', transcriptText = '') {
  const validated = findings.map((finding) => validateFinding(finding, policyText, transcriptText));
  return {
    findings: validated,
    rejectedClaims: validated.filter((f) => f.verification?.status === 'REJECTED').length,
    verifiedCitations: validated.reduce((count, f) => {
      return count
        + (f.verification?.policy?.valid ? 1 : 0)
        + (f.verification?.operational?.valid ? 1 : 0);
    }, 0),
  };
}
