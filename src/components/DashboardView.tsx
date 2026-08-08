import React from 'react';
import { AuditResult } from '../types';
import { ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle2, ArrowRight, FileCheck, Lock, Activity } from 'lucide-react';

interface DashboardViewProps {
  auditResult: AuditResult | null;
  onNavigateAnalyze: () => void;
  onNavigateFindings: () => void;
  onLoadDemo: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  auditResult,
  onNavigateAnalyze,
  onNavigateFindings,
  onLoadDemo,
}) => {
  const score = auditResult ? auditResult.complianceScore : 45;
  const critical = auditResult ? auditResult.summary.critical : 1;
  const warning = auditResult ? auditResult.summary.warning : 1;
  const pass = auditResult ? auditResult.summary.pass : 0;
  const total = auditResult ? auditResult.summary.total : 2;

  return (
    <div id="dashboard-view-container" className="space-y-6">
      {/* Top Banner Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 p-6 rounded-2xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              <Lock className="w-3.5 h-3.5" />
              <span>Grounded Knowledge Agent • Evidence-First Reasoning</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              EvidenceGuard Compliance Audit Agent
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Analyzes messy security policies, regulations, and meeting transcripts. Extracts exact verbatim evidence citations and enforces strict factual grounding.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="dashboard-run-analysis-btn"
              onClick={onNavigateAnalyze}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
            >
              <span>Run New Audit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              id="dashboard-load-demo-btn"
              onClick={onLoadDemo}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-colors cursor-pointer"
            >
              Load Hackathon Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Scorecard & Main Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Compliance Score Widget */}
        <div id="compliance-score-card" className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Evidence & Risk Posture</h2>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="my-6 flex items-center justify-center">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={score >= 80 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-rose-500'}
                  strokeDasharray={`${score}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-black text-white">{score}%</span>
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">Risk Posture</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-400 text-center">
            <div className="mb-2 text-[10px] text-slate-500">Prototype severity-weighted prioritization score • not a regulatory certification</div>
            {score < 70 ? (
              <span className="text-rose-400 font-semibold">⚠️ Action Required: Active data retention policy conflict detected.</span>
            ) : (
              <span className="text-emerald-400 font-semibold">✓ System compliant with ground policy rules.</span>
            )}
          </div>
        </div>

        {/* Breakdown Stat Cards */}
        <div id="summary-breakdown-card" className="lg:col-span-2 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Findings Classification</h2>
              <span className="text-xs text-slate-400 font-medium">Total Items: {total}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Critical Card */}
              <div id="stat-card-critical" className="bg-slate-950 p-4 rounded-xl border border-rose-500/30 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-400">CRITICAL</span>
                  <ShieldAlert className="w-4 h-4 text-rose-400" />
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-black text-white">{critical}</span>
                  <p className="text-[11px] text-slate-400 mt-1">Direct Policy Conflict</p>
                </div>
              </div>

              {/* Warning Card */}
              <div id="stat-card-warning" className="bg-slate-950 p-4 rounded-xl border border-amber-500/30 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-400">WARNING</span>
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-black text-white">{warning}</span>
                  <p className="text-[11px] text-slate-400 mt-1">Conditional / Ambiguous</p>
                </div>
              </div>

              {/* Pass Card */}
              <div id="stat-card-pass" className="bg-slate-950 p-4 rounded-xl border border-emerald-500/30 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-400">PASS</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-black text-white">{pass}</span>
                  <p className="text-[11px] text-slate-400 mt-1">Evidence Verified</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block">Evidence Integrity</span>
              <span className="text-emerald-400 font-bold text-sm">{auditResult?.metrics?.verifiedCitations ?? 0} citations verified</span>
            </div>
            <div>
              <span className="text-slate-400 block">Unsupported Claims</span>
              <span className="text-white font-bold text-sm">{auditResult?.metrics?.rejectedUnsupportedClaims ?? 0} rejected</span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-slate-400 block">Audit Engine</span>
              <span className="text-indigo-400 font-bold text-sm">
                {auditResult?.auditEngine || 'EvidenceAuditorAgent'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Findings Quick Feed */}
      <div id="recent-findings-panel" className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Grounded Audit Findings</h3>
            <p className="text-xs text-slate-400">Cross-referenced against supplied Security Policy and Meeting Transcript</p>
          </div>
          <button
            id="view-all-findings-btn"
            onClick={onNavigateFindings}
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center space-x-1 cursor-pointer"
          >
            <span>View All Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {auditResult?.findings && auditResult.findings.length > 0 ? (
          <div className="space-y-3">
            {auditResult.findings.map((finding) => (
              <div
                key={finding.id}
                className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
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
                    <h4 className="text-sm font-bold text-white">{finding.title}</h4>
                  </div>
                  <p className="text-xs text-slate-300">{finding.summary}</p>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <span className="text-[11px] px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                    Confidence: <strong className="text-emerald-400">{finding.confidence}</strong>
                  </span>
                  <button
                    onClick={onNavigateFindings}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                  >
                    Inspect Evidence
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-xs">
            No audit run executed yet. Click "Load Demo Data" or "Run New Audit" above.
          </div>
        )}
      </div>
    </div>
  );
};
