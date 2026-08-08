import React from 'react';
import { Play, Sparkles, HelpCircle, FileText, MessageSquare, Search, RefreshCw, AlertCircle } from 'lucide-react';

interface AnalyzeViewProps {
  policyText: string;
  setPolicyText: (val: string) => void;
  transcriptText: string;
  setTranscriptText: (val: string) => void;
  question: string;
  setQuestion: (val: string) => void;
  onRunAudit: () => void;
  onLoadDemo: () => void;
  isAuditing: boolean;
  auditProgressStep?: string;
}

export const AnalyzeView: React.FC<AnalyzeViewProps> = ({
  policyText,
  setPolicyText,
  transcriptText,
  setTranscriptText,
  question,
  setQuestion,
  onRunAudit,
  onLoadDemo,
  isAuditing,
  auditProgressStep,
}) => {
  return (
    <div id="analyze-view-container" className="space-y-6">
      {/* Top Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center space-x-2">
            <Search className="w-5 h-5 text-cyan-400" />
            <span>Grounded Compliance Workbench</span>
          </h2>
          <p className="text-xs text-slate-400">
            Provide security policy text and operational transcripts. The EvidenceAuditorAgent will extract grounded findings with exact evidence citations.
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0">
          <button
            id="analyze-load-demo-btn"
            onClick={onLoadDemo}
            disabled={isAuditing}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Load Demo Data</span>
          </button>

          <button
            id="analyze-run-audit-btn"
            onClick={onRunAudit}
            disabled={isAuditing}
            className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center space-x-2 cursor-pointer disabled:opacity-50"
          >
            {isAuditing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Run Compliance Audit</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Notification Bar */}
      {isAuditing && (
        <div id="audit-progress-bar" className="bg-slate-900 border border-emerald-500/40 p-4 rounded-xl flex items-center space-x-3 text-xs text-emerald-300 animate-pulse">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400 shrink-0" />
          <div>
            <span className="font-bold">Executing 10-Step Skill Pipeline:</span>{' '}
            <span>{auditProgressStep || 'Normalizing input → Extracting claims → Retrieving evidence...'}</span>
          </div>
        </div>
      )}

      {/* Document Inputs Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Policy Document Input */}
        <div id="policy-input-container" className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label htmlFor="policy-textarea" className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Security Policy / Regulatory Baseline</span>
              </label>
              <span className="text-[11px] font-mono text-slate-500">
                {policyText.length} chars
              </span>
            </div>

            <textarea
              id="policy-textarea"
              value={policyText}
              onChange={(e) => setPolicyText(e.target.value)}
              placeholder={`Paste official policy guidelines here...\nExample:\n- Employees must use MFA.\n- Inactive customer data must not be retained longer than necessary.\n- Password rotation requirements must be followed only where explicitly defined.`}
              rows={9}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50 resize-y"
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>Source Tag: <strong className="text-slate-400">Security Policy</strong></span>
            <span>Normative Rules Mode</span>
          </div>
        </div>

        {/* Meeting Transcript / Operational Text Input */}
        <div id="transcript-input-container" className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label htmlFor="transcript-textarea" className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-1.5">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                <span>Operational Transcript / System Logs</span>
              </label>
              <span className="text-[11px] font-mono text-slate-500">
                {transcriptText.length} chars
              </span>
            </div>

            <textarea
              id="transcript-textarea"
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder={`Paste meeting dialogue or operational logs here...\nExample:\nManager: "We'll keep inactive customer accounts for five years just in case."\nDeveloper: "Okay, I'll add that to the system."\nManager: "Everyone should already be using MFA."`}
              rows={9}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-y"
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <span>Source Tag: <strong className="text-slate-400">Meeting Transcript</strong></span>
            <span>Operational Reality Mode</span>
          </div>
        </div>
      </div>

      {/* Grounded Query / Question Safeguard Tester */}
      <div id="question-input-container" className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="question-input-field" className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-1.5">
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>Target Grounded Question (Hallucination Safeguard Test)</span>
          </label>
          <span className="text-[11px] text-slate-500">Refuses unevidenced queries automatically</span>
        </div>

        <input
          id="question-input-field"
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder='e.g., "Does the policy require password rotation every 180 days?"'
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500/50"
        />

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Quick Query Templates:</span>
          
          <button
            onClick={() => setQuestion('Does the policy require password rotation every 180 days?')}
            className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-amber-500/40 text-[11px] text-amber-300/80 transition-colors cursor-pointer"
          >
            🚫 Unsupported 180-Day Password Rotation Query
          </button>

          <button
            onClick={() => setQuestion('Is MFA required for all employees?')}
            className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/40 text-[11px] text-emerald-300/80 transition-colors cursor-pointer"
          >
            ✓ Grounded MFA Requirement Query
          </button>
        </div>
      </div>
    </div>
  );
};
