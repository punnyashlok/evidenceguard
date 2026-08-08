import React, { useState } from 'react';
import { AuditResult, Finding, Severity } from '../types';
import { ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle2, HelpCircle, FileText, MessageSquare, ArrowRight, Copy, Check, Lightbulb } from 'lucide-react';

interface FindingsViewProps {
  auditResult: AuditResult | null;
  onNavigateExplorer: () => void;
}

export const FindingsView: React.FC<FindingsViewProps> = ({ auditResult, onNavigateExplorer }) => {
  const [filter, setFilter] = useState<Severity | 'ALL'>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const findings = auditResult?.findings || [];
  const questionResult = auditResult?.questionResult;

  const filteredFindings = findings.filter((f) => {
    if (filter === 'ALL') return true;
    return f.severity === filter;
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div id="findings-view-container" className="space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <span>Grounded Compliance Findings & Citations</span>
          </h2>
          <p className="text-xs text-slate-400">
            Every finding strictly requires verifiable source passages. Non-source recommendations are separated explicitly.
          </p>
        </div>

        {/* Severity Filter Tabs */}
        <div id="severity-filter-tabs" className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-medium">
          {(['ALL', 'CRITICAL', 'WARNING', 'PASS'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setFilter(sev)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                filter === sev
                  ? 'bg-slate-800 text-white font-bold border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Unsupported Question Answer Card (if question result exists) */}
      {questionResult && (
        <div id="question-response-card" className="bg-slate-900 p-6 rounded-2xl border border-indigo-500/30 shadow-lg space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <HelpCircle className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block">Grounded Query Audit</span>
                <h3 className="text-sm font-bold text-white">"{questionResult.question}"</h3>
              </div>
            </div>

            <span
              className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold ${
                questionResult.hasEvidence
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
              }`}
            >
              {questionResult.status}
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="text-sm font-mono font-extrabold text-amber-300">
              {questionResult.answer}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {questionResult.explanation}
            </p>
            {questionResult.citation && (
              <div className="mt-2 pt-2 border-t border-slate-900 text-xs text-slate-400 font-mono">
                Source Citation: <strong className="text-emerald-400">"{questionResult.citation}"</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Findings Cards Feed */}
      <div className="space-y-4">
        {filteredFindings.map((finding) => (
          <div
            key={finding.id}
            id={`finding-card-${finding.id}`}
            className="bg-slate-900 rounded-2xl border border-slate-800 shadow-md p-6 space-y-5"
          >
            {/* Header Line */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-black tracking-wider uppercase ${
                    finding.severity === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : finding.severity === 'WARNING'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : finding.severity === 'PASS'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                  }`}
                >
                  {finding.severity}
                </span>

                <h3 className="text-base font-bold text-white">{finding.title}</h3>
              </div>

              <div className="flex items-center space-x-3">
                <span className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                  Evidence Confidence: <strong className="text-emerald-400">{finding.confidence}</strong>
                </span>

                <button
                  onClick={onNavigateExplorer}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 cursor-pointer"
                >
                  <span>Explore in Source</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Summary */}
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800/80">
              <strong className="text-slate-400 uppercase text-[10px] block mb-1">Factual Assessment:</strong>
              {finding.summary}
            </p>

            {/* Side-by-side Evidence Citations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Policy Evidence Quote */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 relative">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold flex items-center space-x-1.5 text-emerald-400">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Evidence from Security Policy</span>
                  </span>

                  {finding.evidencePolicy?.lineNo && (
                    <span className="text-[10px] font-mono text-slate-500">
                      Line #{finding.evidencePolicy.lineNo}
                    </span>
                  )}
                </div>

                <div className="text-xs font-mono text-slate-200 bg-slate-900/80 p-3 rounded-lg border border-slate-800 italic">
                  "{finding.evidencePolicy?.quote || 'No policy quote required for this item.'}"
                </div>

                {finding.evidencePolicy?.quote && (
                  <button
                    onClick={() => handleCopy(finding.evidencePolicy?.quote || '', `policy-${finding.id}`)}
                    className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 p-1 cursor-pointer"
                    title="Copy Policy Evidence"
                  >
                    {copiedId === `policy-${finding.id}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>

              {/* Operational Evidence Quote */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 relative">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-bold flex items-center space-x-1.5 text-cyan-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Evidence from Operational Transcript</span>
                  </span>

                  {finding.evidenceOperational?.lineNo && (
                    <span className="text-[10px] font-mono text-slate-500">
                      Line #{finding.evidenceOperational.lineNo}
                    </span>
                  )}
                </div>

                <div className="text-xs font-mono text-slate-200 bg-slate-900/80 p-3 rounded-lg border border-slate-800 italic">
                  "{finding.evidenceOperational?.quote || 'No operational quote applicable.'}"
                </div>

                {finding.evidenceOperational?.quote && (
                  <button
                    onClick={() => handleCopy(finding.evidenceOperational?.quote || '', `op-${finding.id}`)}
                    className="absolute top-3 right-3 text-slate-500 hover:text-slate-300 p-1 cursor-pointer"
                    title="Copy Operational Evidence"
                  >
                    {copiedId === `op-${finding.id}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>

            {/* Non-Source Action Recommendation */}
            <div className="bg-amber-500/5 border border-amber-500/20 p-3.5 rounded-xl flex items-start space-x-3 text-xs text-amber-200">
              <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300 block mb-0.5">
                  Remediation Recommendation (Agent Action Advice):
                </span>
                <span>{finding.recommendation}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
