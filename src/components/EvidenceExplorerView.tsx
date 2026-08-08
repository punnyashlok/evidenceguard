import React, { useState } from 'react';
import { AuditResult } from '../types';
import { FileText, MessageSquare, Sparkles, HelpCircle, Eye, CheckCircle2, ShieldAlert } from 'lucide-react';

interface EvidenceExplorerViewProps {
  auditResult: AuditResult | null;
  policyText: string;
  transcriptText: string;
}

export const EvidenceExplorerView: React.FC<EvidenceExplorerViewProps> = ({
  auditResult,
  policyText,
  transcriptText,
}) => {
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(
    auditResult?.findings?.[0]?.id || null
  );

  const selectedFinding = auditResult?.findings?.find((f) => f.id === selectedFindingId);

  const policyLines = (policyText || '').split('\n');
  const transcriptLines = (transcriptText || '').split('\n');

  return (
    <div id="explorer-view-container" className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-violet-400" />
            <span>Interactive Evidence Citation Explorer</span>
          </h2>
          <p className="text-xs text-slate-400">
            Inspect raw source documents line-by-line. Click a finding to jump and highlight verbatim source evidence passages.
          </p>
        </div>

        {/* Finding Selector */}
        {auditResult?.findings && auditResult.findings.length > 0 && (
          <div className="flex items-center space-x-2 shrink-0">
            <label htmlFor="finding-selector-dropdown" className="text-xs font-semibold text-slate-400">Highlight Finding:</label>
            <select
              id="finding-selector-dropdown"
              value={selectedFindingId || ''}
              onChange={(e) => setSelectedFindingId(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-violet-500/50"
            >
              {auditResult.findings.map((f) => (
                <option key={f.id} value={f.id}>
                  [{f.severity}] {f.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Selected Finding Citation Bar */}
      {selectedFinding && (
        <div id="active-finding-banner" className="bg-slate-900/90 border border-violet-500/30 p-4 rounded-xl flex items-center justify-between text-xs">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-violet-400">Active Highlight Focus:</span>
            <h4 className="font-bold text-white">{selectedFinding.title}</h4>
          </div>

          <div className="flex items-center space-x-3 font-mono text-[11px]">
            <span className="text-emerald-400">Policy Quote Matched</span>
            <span className="text-slate-600">|</span>
            <span className="text-cyan-400">Transcript Quote Matched</span>
          </div>
        </div>
      )}

      {/* Side-by-Side Document Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Policy Document Reader */}
        <div id="policy-document-reader" className="bg-slate-900 rounded-2xl border border-slate-800 shadow-md p-5 space-y-3">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
            <span className="font-bold text-emerald-400 flex items-center space-x-1.5">
              <FileText className="w-4 h-4" />
              <span>Source Document: Security Policy</span>
            </span>
            <span className="text-slate-500 font-mono">{policyLines.length} lines</span>
          </div>

          <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs overflow-x-auto max-h-96 space-y-1">
            {policyLines.map((line, idx) => {
              const lineNo = idx + 1;
              const isMatch = selectedFinding?.evidencePolicy?.quote && line.includes(selectedFinding.evidencePolicy.quote.trim());

              return (
                <div
                  key={`policy-line-${lineNo}`}
                  className={`flex items-start space-x-3 px-2 py-1 rounded transition-colors ${
                    isMatch
                      ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/50 font-bold'
                      : 'text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <span className="text-slate-600 select-none w-6 text-right shrink-0">{lineNo}</span>
                  <span className="break-all">{line || ' '}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operational Transcript Reader */}
        <div id="transcript-document-reader" className="bg-slate-900 rounded-2xl border border-slate-800 shadow-md p-5 space-y-3">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-800">
            <span className="font-bold text-cyan-400 flex items-center space-x-1.5">
              <MessageSquare className="w-4 h-4" />
              <span>Source Document: Meeting Transcript</span>
            </span>
            <span className="text-slate-500 font-mono">{transcriptLines.length} lines</span>
          </div>

          <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-xs overflow-x-auto max-h-96 space-y-1">
            {transcriptLines.map((line, idx) => {
              const lineNo = idx + 1;
              const isMatch = selectedFinding?.evidenceOperational?.quote && line.includes(selectedFinding.evidenceOperational.quote.trim());

              return (
                <div
                  key={`transcript-line-${lineNo}`}
                  className={`flex items-start space-x-3 px-2 py-1 rounded transition-colors ${
                    isMatch
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 font-bold'
                      : 'text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <span className="text-slate-600 select-none w-6 text-right shrink-0">{lineNo}</span>
                  <span className="break-all">{line || ' '}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grounding Safeguard Demonstration Card */}
      <div id="grounding-safeguard-explorer-card" className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-md space-y-4">
        <div className="flex items-center space-x-2">
          <HelpCircle className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Hallucination Defense Verification Log</h3>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-mono">Sample Test Query:</span>
            <span className="text-amber-400 font-mono font-bold">"Does the policy require password rotation every 180 days?"</span>
          </div>

          <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 font-mono font-bold">
            System Response: INSUFFICIENT EVIDENCE — I will not infer an answer.
          </div>

          <p className="text-slate-300 leading-relaxed">
            <strong>Safeguard Explanation:</strong> The supplied Security Policy states that password rotation requirements must be followed only where explicitly defined, but contains no mention of a 180-day rotation requirement. EvidenceGuard refuses to infer or fabricate a timeframe.
          </p>
        </div>
      </div>
    </div>
  );
};
