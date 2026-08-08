/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { AnalyzeView } from './components/AnalyzeView';
import { FindingsView } from './components/FindingsView';
import { EvidenceExplorerView } from './components/EvidenceExplorerView';
import { PipelineView } from './components/PipelineView';
import { AuditResult } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analyze' | 'findings' | 'explorer' | 'pipeline'>('dashboard');
  
  const [policyText, setPolicyText] = useState<string>('');
  const [transcriptText, setTranscriptText] = useState<string>('');
  const [question, setQuestion] = useState<string>('');

  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [auditProgressStep, setAuditProgressStep] = useState<string>('');

  // Initial setup & load demo data on startup
  useEffect(() => {
    async function init() {
      try {
        const healthRes = await fetch('/api/health');
        if (healthRes.ok) {
          const healthData = await healthRes.json();
          setHasApiKey(Boolean(healthData.hasApiKey));
        }

        // Fetch demo data
        const demoRes = await fetch('/api/demo');
        if (demoRes.ok) {
          const demoData = await demoRes.json();
          setPolicyText(demoData.policyText);
          setTranscriptText(demoData.transcriptText);
          setQuestion(demoData.sampleQuestion);

          // Trigger initial audit with demo data
          executeAudit(demoData.policyText, demoData.transcriptText, demoData.sampleQuestion);
        }
      } catch (err) {
        console.warn('Backend server init error:', err);
      }
    }

    init();
  }, []);

  const executeAudit = async (pText: string, tText: string, qText: string) => {
    setIsAuditing(true);
    setAuditProgressStep('1. Normalizing input documents & parsing line structures...');

    setTimeout(() => {
      setAuditProgressStep('2. Extracting claims & identifying normative requirements...');
    }, 400);

    setTimeout(() => {
      setAuditProgressStep('4. Retrieving evidence & aligning cross-references...');
    }, 800);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          policyText: pText,
          transcriptText: tText,
          question: qText,
        }),
      });

      if (response.ok) {
        const result: AuditResult = await response.json();
        setAuditResult(result);
      } else {
        console.error('Audit response failed:', response.statusText);
      }
    } catch (err) {
      console.error('Audit execution error:', err);
    } finally {
      setIsAuditing(false);
      setAuditProgressStep('');
    }
  };

  const handleRunAudit = () => {
    executeAudit(policyText, transcriptText, question);
  };

  const handleLoadDemo = async () => {
    try {
      const demoRes = await fetch('/api/demo');
      if (demoRes.ok) {
        const demoData = await demoRes.json();
        setPolicyText(demoData.policyText);
        setTranscriptText(demoData.transcriptText);
        setQuestion(demoData.sampleQuestion);
        executeAudit(demoData.policyText, demoData.transcriptText, demoData.sampleQuestion);
      }
    } catch (err) {
      console.error('Load demo error:', err);
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      {/* App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLoadDemo={handleLoadDemo}
        isAuditing={isAuditing}
        hasApiKey={hasApiKey}
      />

      {/* Main Content Viewport */}
      <main id="main-content-area" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            auditResult={auditResult}
            onNavigateAnalyze={() => setActiveTab('analyze')}
            onNavigateFindings={() => setActiveTab('findings')}
            onLoadDemo={handleLoadDemo}
          />
        )}

        {activeTab === 'analyze' && (
          <AnalyzeView
            policyText={policyText}
            setPolicyText={setPolicyText}
            transcriptText={transcriptText}
            setTranscriptText={setTranscriptText}
            question={question}
            setQuestion={setQuestion}
            onRunAudit={handleRunAudit}
            onLoadDemo={handleLoadDemo}
            isAuditing={isAuditing}
            auditProgressStep={auditProgressStep}
          />
        )}

        {activeTab === 'findings' && (
          <FindingsView
            auditResult={auditResult}
            onNavigateExplorer={() => setActiveTab('explorer')}
          />
        )}

        {activeTab === 'explorer' && (
          <EvidenceExplorerView
            auditResult={auditResult}
            policyText={policyText}
            transcriptText={transcriptText}
          />
        )}

        {activeTab === 'pipeline' && (
          <PipelineView auditResult={auditResult} />
        )}
      </main>

      {/* Footer */}
      <footer id="app-footer" className="bg-slate-900 border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>EvidenceGuard • Knowledge and Compliance Agent Track</span>
          <span className="font-mono text-[11px]">
            Skill Pipeline: <strong className="text-emerald-400">groundedComplianceAudit</strong> • Agent: <strong className="text-indigo-400">EvidenceAuditorAgent</strong>
          </span>
        </div>
      </footer>
    </div>
  );
}
