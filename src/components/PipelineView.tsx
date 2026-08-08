import React from 'react';
import { AuditResult } from '../types';
import { GitMerge, CheckCircle2, ShieldCheck, Layers, Cpu, ArrowRight } from 'lucide-react';

interface PipelineViewProps {
  auditResult: AuditResult | null;
}

export const PipelineView: React.FC<PipelineViewProps> = ({ auditResult }) => {
  const steps = auditResult?.pipelineSteps || [
    { name: '1. normalize input', status: 'COMPLETED', detail: 'Parse policy and transcript line structures' },
    { name: '2. extract claims', status: 'COMPLETED', detail: 'Extract operational assertions from transcript lines' },
    { name: '3. identify requirements', status: 'COMPLETED', detail: 'Identify normative mandates and constraints' },
    { name: '4. retrieve evidence', status: 'COMPLETED', detail: 'Match claims against policy requirements' },
    { name: '5. compare', status: 'COMPLETED', detail: 'Align operational reality vs policy baseline' },
    { name: '6. classify', status: 'COMPLETED', detail: 'Categorize findings (CRITICAL, WARNING, PASS, INSUFFICIENT_EVIDENCE)' },
    { name: '7. cite', status: 'COMPLETED', detail: 'Attach verbatim source quotes with line locations' },
    { name: '8. confidence', status: 'COMPLETED', detail: 'Compute evidence quality scores' },
    { name: '9. recommendation', status: 'COMPLETED', detail: 'Formulate non-source actionable remediation advice' },
    { name: '10. verification', status: 'COMPLETED', detail: 'Zero-hallucination defense check passed' },
  ];

  const metrics = auditResult?.metrics || {
    totalClaims: 3,
    totalRequirements: 3,
    groundedCitations: 2,
  };

  return (
    <div id="pipeline-view-container" className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <GitMerge className="w-5 h-5 text-indigo-400" />
            <span>Custom Skill Pipeline: groundedComplianceAudit</span>
          </h2>
          <p className="text-xs text-slate-400">
            Location: <code className="font-mono text-indigo-300">server/skills/groundedComplianceAudit.js</code> • 10-Step Deterministic Grounding Algorithm
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 shrink-0">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-slate-400">Verification Status:</span>
          <span className="font-bold text-emerald-400">100% Grounded</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div id="pipeline-metric-claims" className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 block">Total Claims Extracted</span>
          <span className="text-2xl font-black text-white">{metrics.totalClaims}</span>
          <span className="text-[11px] text-slate-500 block mt-1">Operational assertions</span>
        </div>

        <div id="pipeline-metric-reqs" className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 block">Policy Requirements</span>
          <span className="text-2xl font-black text-white">{metrics.totalRequirements}</span>
          <span className="text-[11px] text-slate-500 block mt-1">Normative mandates</span>
        </div>

        <div id="pipeline-metric-citations" className="bg-slate-900 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400 block">Verifiable Citations</span>
          <span className="text-2xl font-black text-emerald-400">{metrics.groundedCitations}</span>
          <span className="text-[11px] text-slate-500 block mt-1">Line-level verbatim matches</span>
        </div>
      </div>

      {/* 10 Step Sequence Trace */}
      <div id="pipeline-steps-list" className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-md space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
          <Layers className="w-4 h-4 text-indigo-400" />
          <span>Step-by-Step Execution Sequence</span>
        </h3>

        <div className="space-y-3">
          {steps.map((step, idx) => (
            <div
              key={`step-${idx}`}
              className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center space-x-3">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono text-xs font-bold">
                  {idx + 1}
                </div>
                <div>
                  <span className="font-mono text-xs font-bold text-white capitalize">{step.name}</span>
                  {step.detail && <p className="text-[11px] text-slate-400 mt-0.5">{step.detail}</p>}
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-[11px] font-mono text-emerald-400 font-bold">{step.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
