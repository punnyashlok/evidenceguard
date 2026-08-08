export type Severity = 'CRITICAL' | 'WARNING' | 'PASS' | 'INSUFFICIENT_EVIDENCE';

export interface EvidenceCitation {
  quote: string;
  source: string;
  lineNo?: number;
}

export interface Finding {
  id: string;
  title: string;
  severity: Severity;
  status: string;
  summary: string;
  evidencePolicy?: EvidenceCitation | null;
  evidenceOperational?: EvidenceCitation | null;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendation: string;
  grounded: boolean;
}

export interface QuestionResult {
  question: string;
  status: string;
  answer: string;
  explanation: string;
  citation?: string;
  hasEvidence: boolean;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface PipelineStep {
  name: string;
  status: string;
  detail?: string;
}

export interface AuditResult {
  status: string;
  complianceScore: number;
  summary: {
    critical: number;
    warning: number;
    pass: number;
    total: number;
    groundingStatus?: string;
    insufficient?: number;
  };
  findings: Finding[];
  questionResult?: QuestionResult | null;
  rawInputs?: {
    policy: string;
    transcript: string;
  };
  pipelineSteps?: PipelineStep[];
  metrics?: {
    totalClaims: number;
    totalRequirements: number;
    groundedCitations: number;
    verifiedCitations?: number;
    rejectedUnsupportedClaims?: number;
    groundingValidation?: string;
  };
  auditEngine?: string;
}
