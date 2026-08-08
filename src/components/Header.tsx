import React from 'react';
import { ShieldCheck, Cpu, Play, Sparkles, LayoutDashboard, Search, FileSearch, GitMerge } from 'lucide-react';

interface HeaderProps {
  activeTab: 'dashboard' | 'analyze' | 'findings' | 'explorer' | 'pipeline';
  setActiveTab: (tab: 'dashboard' | 'analyze' | 'findings' | 'explorer' | 'pipeline') => void;
  onLoadDemo: () => void;
  isAuditing: boolean;
  hasApiKey: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onLoadDemo,
  isAuditing,
  hasApiKey,
}) => {
  return (
    <header id="header-container" className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div id="brand-logo-icon" className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span id="brand-title" className="font-bold text-lg tracking-tight text-white">EvidenceGuard</span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  MVP Hackathon
                </span>
              </div>
              <p className="text-xs text-slate-400">Knowledge & Compliance Agent • Evidence-Grounded</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav id="header-nav-tabs" className="hidden md:flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              id="tab-btn-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-emerald-400" />
              <span>Dashboard</span>
            </button>

            <button
              id="tab-btn-analyze"
              onClick={() => setActiveTab('analyze')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'analyze'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span>Analyze</span>
            </button>

            <button
              id="tab-btn-findings"
              onClick={() => setActiveTab('findings')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'findings'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <FileSearch className="w-3.5 h-3.5 text-amber-400" />
              <span>Findings</span>
            </button>

            <button
              id="tab-btn-explorer"
              onClick={() => setActiveTab('explorer')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'explorer'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>Evidence Explorer</span>
            </button>

            <button
              id="tab-btn-pipeline"
              onClick={() => setActiveTab('pipeline')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'pipeline'
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <GitMerge className="w-3.5 h-3.5 text-indigo-400" />
              <span>Pipeline Skill</span>
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center space-x-3">
            <div id="status-pill-container" className="hidden lg:flex items-center space-x-2 text-xs bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Cpu className={`w-3.5 h-3.5 ${hasApiKey ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span className="text-slate-400">Mode:</span>
              <span className="font-semibold text-slate-200">
                {hasApiKey ? 'Gemini 3.6 Flash' : 'Deterministic Engine'}
              </span>
            </div>

            <button
              id="header-load-demo-btn"
              onClick={onLoadDemo}
              disabled={isAuditing}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Load Demo Data</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
