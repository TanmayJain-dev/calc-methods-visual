'use client';

import React, { useState } from 'react';
import { TOPICS, MethodTopic } from '../lib/methodsData';
import { MathView } from '../components/MathView';
import { InteractiveVisualizer } from '../components/InteractiveVisualizer';
import { DerivationDrawer } from '../components/DerivationDrawer';
import { ExamSolverTable } from '../components/ExamSolverTable';
import { PYQCarousel } from '../components/PYQCarousel';
import { ExamTrapRadar } from '../components/ExamTrapRadar';
import { MockExamSimulator } from '../components/MockExamSimulator';
import {
  Calculator,
  Search,
  BookOpen,
  Zap,
  ShieldAlert,
  GraduationCap,
  Layers,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export default function HomePage() {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(TOPICS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'methods' | 'traps' | 'mock'>('methods');

  const activeTopic = TOPICS.find((t) => t.id === selectedTopicId) || TOPICS[0];

  const filteredTopics = TOPICS.filter(
    (t) =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-sky-500/30 selection:text-sky-200">
      {/* Film Grain Texture */}
      <div className="fixed inset-0 pointer-events-none opacity-20 z-50 mix-blend-screen bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090b]/80 backdrop-blur-md px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm tracking-tight text-white">CalcMethods Visual</h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-sky-400/30 bg-sky-400/10 text-sky-300">
                ES-201 Units 1 & 2
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">GGSIPU / MAIT Official Exam Engine</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-900 border border-white/10 text-xs">
          <button
            onClick={() => setActiveTab('methods')}
            className={`px-3 py-1.5 rounded-lg transition font-medium ${
              activeTab === 'methods' ? 'bg-sky-500 text-black font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Methods & Visualizer
          </button>
          <button
            onClick={() => setActiveTab('traps')}
            className={`px-3 py-1.5 rounded-lg transition font-medium flex items-center gap-1.5 ${
              activeTab === 'traps' ? 'bg-rose-500 text-white font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> Exam Traps
          </button>
          <button
            onClick={() => setActiveTab('mock')}
            className={`px-3 py-1.5 rounded-lg transition font-medium flex items-center gap-1.5 ${
              activeTab === 'mock' ? 'bg-amber-500 text-black font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" /> Mock Exam
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-4 lg:p-6 gap-6">
        {/* Sidebar Navigation */}
        <aside className="w-full lg:w-80 shrink-0 space-y-4">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search methods, formulas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900/80 border border-white/10 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-sky-500/50 transition"
            />
          </div>

          {/* Unit 1 Topics */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-2 text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
              <span>Unit 1: Roots & Optimization</span>
              <span>6 Methods</span>
            </div>
            {filteredTopics
              .filter((t) => t.unit === 1)
              .map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => {
                    setSelectedTopicId(topic.id);
                    setActiveTab('methods');
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-center justify-between ${
                    selectedTopicId === topic.id && activeTab === 'methods'
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-200 font-medium shadow-sm'
                      : 'border-white/5 bg-zinc-950/40 hover:bg-white/5 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                      {topic.badge}
                    </span>
                    <span className="truncate">{topic.title}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                </button>
              ))}
          </div>

          {/* Unit 2 Topics */}
          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between px-2 text-[11px] font-mono text-zinc-500 uppercase tracking-wider">
              <span>Unit 2: Interpolation & Quadrature</span>
              <span>6 Methods</span>
            </div>
            {filteredTopics
              .filter((t) => t.unit === 2)
              .map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => {
                    setSelectedTopicId(topic.id);
                    setActiveTab('methods');
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition flex items-center justify-between ${
                    selectedTopicId === topic.id && activeTab === 'methods'
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-200 font-medium shadow-sm'
                      : 'border-white/5 bg-zinc-950/40 hover:bg-white/5 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">
                      {topic.badge}
                    </span>
                    <span className="truncate">{topic.title}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                </button>
              ))}
          </div>
        </aside>

        {/* Center Canvas & Workbench */}
        <main className="flex-1 space-y-6 min-w-0">
          {activeTab === 'traps' ? (
            <ExamTrapRadar />
          ) : activeTab === 'mock' ? (
            <MockExamSimulator />
          ) : (
            <>
              {/* Header Card */}
              <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-5 backdrop-blur-md space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                      Unit {activeTopic.unit} • {activeTopic.category}
                    </span>
                    {activeTopic.orderOfConvergence && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Order: {activeTopic.orderOfConvergence}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-zinc-500">Curriculum: GGSIPU / MAIT</span>
                </div>

                <h2 className="text-xl font-bold tracking-tight text-white">{activeTopic.title}</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">{activeTopic.summary}</p>

                {/* Mathematical Formula Card */}
                <div className="p-3 rounded-xl bg-black/60 border border-white/5 flex items-center justify-center overflow-x-auto text-sky-300 text-sm">
                  <MathView math={activeTopic.formulaTex} block />
                </div>
              </div>

              {/* Interactive Visualizer Canvas */}
              <InteractiveVisualizer methodId={activeTopic.id} />

              {/* Tabular Solver Layout */}
              <ExamSolverTable methodId={activeTopic.id} />

              {/* Theory Derivation Drawer */}
              <DerivationDrawer
                title={activeTopic.derivation.title}
                steps={activeTopic.derivation.steps}
              />

              {/* University Solved PYQs */}
              <PYQCarousel pyqs={activeTopic.pyqs} />
            </>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#09090b] px-4 py-4 mt-auto text-center text-xs text-zinc-500 font-mono">
        CalcMethods Visual • Designed for ES-201 Computational Methods • GGSIPU Semester 3
      </footer>
    </div>
  );
}
