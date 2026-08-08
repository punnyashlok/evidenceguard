/**
 * @file audit.test.js
 * Automated Test Suite for EvidenceGuard
 *
 * Tests:
 * 1. Grounded claim
 * 2. Unsupported claim ("Does the policy require password rotation every 180 days?")
 * 3. Compliance conflict (Data retention policy conflict)
 * 4. Empty input
 * 5. Malformed input
 * 6. Demo mode
 * 7. Agent output structure
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runGroundedComplianceAudit, normalizeInput } from '../server/skills/groundedComplianceAudit.js';
import { EvidenceAuditorAgent } from '../server/agents/EvidenceAuditorAgent.js';
import { verifyCitation, validateFinding, validateQuestionResult } from '../server/skills/verifyGrounding.js';

// Sample Demo Data from Requirements
const DEMO_POLICY = `Employees must use MFA.
Inactive customer data must not be retained longer than necessary.
Password rotation requirements must be followed only where explicitly defined.`;

const DEMO_TRANSCRIPT = `Manager: "We'll keep inactive customer accounts for five years just in case."
Developer: "Okay, I'll add that to the system."
Manager: "Everyone should already be using MFA."`;

test('1. Grounded Claim Verification - MFA Requirement', () => {
  const result = runGroundedComplianceAudit(DEMO_POLICY, DEMO_TRANSCRIPT);
  assert.equal(result.status, 'SUCCESS');
  
  const mfaFinding = result.findings.find((f) => f.id === 'finding-mfa-compliance');
  assert.ok(mfaFinding, 'Should identify MFA finding');
  assert.equal(mfaFinding.severity, 'WARNING');
  assert.equal(mfaFinding.evidencePolicy.quote, 'Employees must use MFA.');
  assert.equal(mfaFinding.evidenceOperational.quote, 'Manager: "Everyone should already be using MFA."');
  assert.equal(mfaFinding.confidence, 'HIGH');
  assert.equal(mfaFinding.status, 'EVIDENCE_INCONCLUSIVE');
});

test('2. Unsupported Claim Handling - 180-Day Password Rotation Query', () => {
  const unsupportedQuery = 'Does the policy require password rotation every 180 days?';
  const result = runGroundedComplianceAudit(DEMO_POLICY, DEMO_TRANSCRIPT, unsupportedQuery);
  
  assert.ok(result.questionResult, 'Should contain questionResult');
  assert.equal(result.questionResult.answer, 'INSUFFICIENT EVIDENCE — I will not infer an answer.');
  assert.equal(result.questionResult.status, 'INSUFFICIENT_EVIDENCE');
  assert.ok(result.questionResult.explanation.includes('no 180-day') || result.questionResult.explanation.includes('no mention'));
  assert.equal(result.questionResult.hasEvidence, false);
});

test('3. Compliance Conflict Detection - Data Retention Conflict', () => {
  const result = runGroundedComplianceAudit(DEMO_POLICY, DEMO_TRANSCRIPT);
  
  const conflict = result.findings.find((f) => f.severity === 'CRITICAL');
  assert.ok(conflict, 'Should detect CRITICAL compliance conflict');
  assert.equal(conflict.title, 'Data Retention Policy Conflict');
  assert.ok(conflict.evidencePolicy.quote.includes('not be retained longer than necessary'));
  assert.ok(conflict.evidenceOperational.quote.includes('five years just in case'));
  assert.equal(conflict.confidence, 'HIGH');
  assert.ok(conflict.recommendation.includes('documented retention period'));
});

test('4. Empty Input Handling', () => {
  const result = runGroundedComplianceAudit('', '');
  assert.equal(result.status, 'EMPTY_INPUT');
  assert.equal(result.complianceScore, 0);
  assert.equal(result.findings.length, 0);
  assert.ok(Array.isArray(result.pipelineSteps));
});

test('5. Malformed Input Handling', () => {
  // Pass null, undefined, or unexpected types
  const result1 = runGroundedComplianceAudit(null, undefined, null);
  assert.equal(result1.status, 'EMPTY_INPUT');

  const normalized = normalizeInput('   \n\n  ', '  ');
  assert.equal(normalized.isEmpty, true);

  const result2 = runGroundedComplianceAudit('Just text without rules', 'Noise lines');
  assert.equal(result2.status, 'SUCCESS');
  assert.ok(Array.isArray(result2.findings));
});

test('6. Demo Mode Execution (Works Without GEMINI_API_KEY)', async () => {
  const agent = new EvidenceAuditorAgent(null); // No API key
  const auditRes = await agent.audit({
    policyText: DEMO_POLICY,
    transcriptText: DEMO_TRANSCRIPT,
    question: 'Does the policy require password rotation every 180 days?',
    forceDemo: true,
  });

  assert.equal(auditRes.status, 'SUCCESS');
  assert.ok(auditRes.auditEngine.includes('Deterministic'));
  assert.equal(auditRes.questionResult.answer, 'INSUFFICIENT EVIDENCE — I will not infer an answer.');
});

test('7. Agent Output Structure Verification', async () => {
  const agent = new EvidenceAuditorAgent();
  const res = await agent.audit({
    policyText: DEMO_POLICY,
    transcriptText: DEMO_TRANSCRIPT,
    question: 'Is MFA required?',
  });

  // Verify top-level structure
  assert.ok('complianceScore' in res, 'Must contain complianceScore');
  assert.ok('summary' in res, 'Must contain summary');
  assert.ok('findings' in res, 'Must contain findings array');
  assert.ok(Array.isArray(res.findings));
  assert.ok('pipelineSteps' in res, 'Must contain pipelineSteps');
  assert.ok('metrics' in res, 'Must contain metrics');

  // Verify finding properties
  if (res.findings.length > 0) {
    const f = res.findings[0];
    assert.ok('id' in f);
    assert.ok('title' in f);
    assert.ok('severity' in f);
    assert.ok('summary' in f);
    assert.ok('confidence' in f);
    assert.ok('recommendation' in f);
  }
});


test('8. Citation Verification Rejects Fabricated Evidence', () => {
  const check = verifyCitation(
    { quote: 'This sentence does not exist.', source: 'Security Policy', lineNo: 1 },
    DEMO_POLICY,
    'Security Policy'
  );
  assert.equal(check.valid, false);
});

test('9. Citation Verification Accepts Exact Evidence', () => {
  const check = verifyCitation(
    { quote: 'Employees must use MFA.', source: 'Security Policy', lineNo: 1 },
    DEMO_POLICY,
    'Security Policy'
  );
  assert.equal(check.valid, true);
});

test('10. Operational Intent Is Not Proof of Enforcement', () => {
  const finding = {
    id: 'mfa',
    title: 'Multi-Factor Authentication (MFA) Requirement Verification',
    severity: 'PASS',
    status: 'VERIFIED',
    summary: 'MFA is used.',
    evidencePolicy: { quote: 'Employees must use MFA.', source: 'Security Policy', lineNo: 1 },
    evidenceOperational: { quote: 'Manager: "Everyone should already be using MFA."', source: 'Meeting Transcript', lineNo: 3 },
    confidence: 'HIGH',
    recommendation: 'Audit MFA.',
    grounded: true,
  };
  const checked = validateFinding(finding, DEMO_POLICY, DEMO_TRANSCRIPT);
  assert.equal(checked.severity, 'WARNING');
  assert.equal(checked.status, 'EVIDENCE_INCONCLUSIVE');
});
