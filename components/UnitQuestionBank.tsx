'use client';

import React, { useMemo, useState } from 'react';
import {
  BookCheck,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Filter,
  Layers,
  PenLine,
} from 'lucide-react';
import { IPU_PYQ_PAPERS } from '../lib/archiveData';
import {
  ALL_QUESTION_BANK_ITEMS,
  UNIT_METADATA,
  UNIT_SECTIONS,
  type QuestionBankItem,
  type QuestionKind,
  type UnitId,
} from '../lib/questionBankData';
import type { ActivePdfDocument } from './BorderlessPdfViewer';
import { RichMathText } from './RichMathText';

interface UnitQuestionBankProps {
  onOpenPdf: (doc: ActivePdfDocument) => void;
  initialUnit?: UnitId;
}

type ExamFilter = 'all' | 'endsem' | 'midsem';
type KindFilter = 'all' | QuestionKind;

function QuestionBankCard({
  item,
  forceOpen,
  onOpenPdf,
}: {
  item: QuestionBankItem;
  forceOpen: boolean;
  onOpenPdf: (doc: ActivePdfDocument) => void;
}) {
  const [localOpen, setLocalOpen] = useState(false);
  const isOpen = forceOpen || localOpen;

  const paper = useMemo(
    () => IPU_PYQ_PAPERS.find((p) => p.id === item.paperId),
    [item.paperId],
  );

  const examBadgeStyle =
    item.examType === 'End-Sem'
      ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/25'
      : item.examType === 'Mid-Sem'
        ? 'bg-[var(--converged-soft)] text-[var(--converged)] border border-[var(--converged-border)]'
        : 'bg-[var(--bg-subtle)] text-[var(--ink-primary)] border border-[var(--border-main)]';

  const kindBadgeStyle =
    item.kind === 'Proof'
      ? 'text-[var(--accent)] border-[var(--accent)]/25 bg-[var(--bg-surface)]'
      : item.kind === 'Theory'
        ? 'text-[var(--converged)] border-[var(--converged-border)] bg-[var(--bg-surface)]'
        : 'text-[var(--ink-muted)] border-[var(--border-main)] bg-[var(--bg-surface)]';

  const handleOpenPaper = (mode: 'paper' | 'answers') => {
    if (!paper) return;
    onOpenPdf({
      title: paper.title,
      subtitle:
        mode === 'answers'
          ? 'Official exam-ready worked solutions'
          : 'Original university question paper',
      pdfUrl: paper.pdfUrl,
      answersUrl: paper.answersUrl,
      initialMode: mode,
    });
  };

  return (
    <article className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-elevated)] overflow-hidden">
      <div className="p-4 space-y-3">
        {/* Top Metadata Row: Paper Source + Q.No + Marks + Kind */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
            <span className={`px-2 py-0.5 rounded font-bold ${examBadgeStyle}`}>
              {item.paperLabel}
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-main)] font-bold text-[var(--ink-primary)]">
              {item.qno}
            </span>
            <span className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] font-semibold">
              {item.marks}M
            </span>
            <span className={`px-2 py-0.5 rounded border font-semibold ${kindBadgeStyle}`}>
              {item.kind}
            </span>
          </div>

          {paper && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleOpenPaper('paper')}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)] transition-colors"
                title={`Open ${paper.title} question paper`}
              >
                <FileText className="w-3 h-3" /> Paper
              </button>
              <button
                type="button"
                onClick={() => handleOpenPaper('answers')}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                title={`Open ${paper.title} solved key PDF`}
              >
                <FileCheck2 className="w-3 h-3" /> Key PDF
              </button>
            </div>
          )}
        </div>

        {/* Question Statement */}
        <div className="text-sm sm:text-[15px] leading-relaxed font-medium text-[var(--ink-primary)]">
          <RichMathText text={item.question} />
        </div>

        {/* Expand / Collapse Solution Trigger */}
        <div className="pt-1 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setLocalOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] hover:underline"
          >
            {isOpen ? (
              <>
                Hide Exam Answer <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Show How to Solve &amp; What to Write <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expanded Answer Body */}
      {isOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
          {/* What to Write in Exam */}
          {item.whatToWrite.length > 0 && (
            <div className="rounded-lg border-l-4 border-l-[var(--accent)] border border-[var(--border-main)] bg-[var(--bg-elevated)] px-3.5 py-3 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                <PenLine className="w-3.5 h-3.5" /> What to Write in the Exam
              </div>
              <ul className="space-y-1">
                {item.whatToWrite.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-[var(--ink-primary)]"
                  >
                    <span className="text-[var(--accent)] font-bold shrink-0 mt-0.5">•</span>
                    <span>
                      <RichMathText text={point} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Detailed Step-by-Step Solution */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              <BookCheck className="w-3.5 h-3.5 text-[var(--converged)]" /> Step-by-Step Solution
            </div>
            <ol className="space-y-2">
              {item.solutionSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)]"
                >
                  <span className="font-mono text-xs font-bold text-[var(--accent)] shrink-0 mt-0.5">
                    {idx + 1}.
                  </span>
                  <span>
                    <RichMathText text={step} />
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Final Answer Box */}
          <div className="rounded-lg bg-[var(--converged-soft)] border border-[var(--converged-border)] px-3.5 py-2.5">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--converged)] block mb-0.5">
              Final Answer (Write Clearly &amp; Box It)
            </span>
            <div className="text-xs sm:text-sm font-semibold text-[var(--ink-primary)] leading-relaxed">
              <RichMathText text={item.finalAnswer} />
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export function UnitQuestionBank({
  onOpenPdf,
  initialUnit = 'unit1',
}: UnitQuestionBankProps) {
  const [activeUnit, setActiveUnit] = useState<UnitId>(initialUnit);
  const [examFilter, setExamFilter] = useState<ExamFilter>('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [activeSectionId, setActiveSectionId] = useState<string>('all');
  const [expandAll, setExpandAll] = useState(false);

  const unitCounts = useMemo(() => {
    const counts: Record<UnitId, number> = {
      unit1: 0,
      unit2: 0,
      unit3: 0,
      unit4: 0,
    };
    for (const q of ALL_QUESTION_BANK_ITEMS) {
      counts[q.unitId] += 1;
    }
    return counts;
  }, []);

  const currentUnitMeta = useMemo(
    () => UNIT_METADATA.find((u) => u.id === activeUnit) ?? UNIT_METADATA[0],
    [activeUnit],
  );

  const currentUnitSections = useMemo(
    () => UNIT_SECTIONS.filter((s) => s.unitId === activeUnit),
    [activeUnit],
  );

  const unitQuestions = useMemo(
    () => ALL_QUESTION_BANK_ITEMS.filter((q) => q.unitId === activeUnit),
    [activeUnit],
  );

  const filteredQuestions = useMemo(() => {
    return unitQuestions.filter((q) => {
      if (examFilter === 'endsem' && q.examType !== 'End-Sem') return false;
      if (examFilter === 'midsem' && q.examType === 'End-Sem') return false;
      if (kindFilter !== 'all' && q.kind !== kindFilter) return false;
      if (activeSectionId !== 'all' && q.sectionId !== activeSectionId) return false;
      return true;
    });
  }, [unitQuestions, examFilter, kindFilter, activeSectionId]);

  const endSemCount = useMemo(
    () => unitQuestions.filter((q) => q.examType === 'End-Sem').length,
    [unitQuestions],
  );
  const midSemCount = unitQuestions.length - endSemCount;

  const handleSelectUnit = (unitId: UnitId) => {
    setActiveUnit(unitId);
    setActiveSectionId('all');
  };

  return (
    <div className="space-y-5">
      {/* Unit Selector Tabs (Units 1–4) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {UNIT_METADATA.map((unit) => {
          const isActive = unit.id === activeUnit;
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => handleSelectUnit(unit.id)}
              className={`rounded-xl border p-3.5 text-left transition-all ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] shadow-xs'
                  : 'border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-[var(--ink-muted)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[11px] font-mono font-bold uppercase tracking-wider ${
                    isActive ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  {unit.number}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    isActive
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {unitCounts[unit.id]} Qs
                </span>
              </div>
              <div className="font-grotesk text-sm font-bold text-[var(--ink-primary)] mt-1 leading-snug">
                {unit.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Unit Summary Banner */}
      <section className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
              <Layers className="w-3.5 h-3.5" />
              <span>{currentUnitMeta.number} Question Bank</span>
              <span>·</span>
              <span className="text-[var(--ink-muted)]">
                {endSemCount} End-Sem + {midSemCount} Mid-Sem / Class Test
              </span>
            </div>
            <h2 className="font-grotesk text-xl sm:text-2xl font-bold text-[var(--ink-primary)]">
              {currentUnitMeta.title}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              {currentUnitMeta.subtitle}
            </p>
            <p className="text-xs font-medium text-[var(--converged)]">
              Exam Weightage: {currentUnitMeta.examFocus}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpandAll((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors shrink-0 ${
              expandAll
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--accent)]'
            }`}
          >
            {expandAll ? (
              <>
                <EyeOff className="w-3.5 h-3.5" /> Collapse All Solutions
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" /> Expand All Solutions
              </>
            )}
          </button>
        </div>

        {/* Filters Row */}
        <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Exam Type Filter */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-1 text-xs font-mono">
              <Filter className="w-3 h-3 text-[var(--ink-muted)] ml-1.5 mr-0.5" />
              {(
                [
                  ['all', `All (${unitQuestions.length})`],
                  ['endsem', `End-Sem (${endSemCount})`],
                  ['midsem', `Mid-Sem (${midSemCount})`],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setExamFilter(val)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    examFilter === val
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Kind Filter */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-main)] bg-[var(--bg-elevated)] p-1 text-xs font-mono">
              {(['all', 'Numerical', 'Theory', 'Proof'] as const).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setKindFilter(val)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    kindFilter === val
                      ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {val === 'all' ? 'All Types' : val}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs font-mono text-[var(--ink-muted)]">
            Showing <strong className="text-[var(--ink-primary)]">{filteredQuestions.length}</strong> questions
          </span>
        </div>

        {/* Section-Wise Quick Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveSectionId('all')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
              activeSectionId === 'all'
                ? 'bg-[var(--ink-primary)] text-[var(--bg-surface)] border-[var(--ink-primary)]'
                : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border-[var(--border-main)] hover:border-[var(--accent)]'
            }`}
          >
            All Sections ({currentUnitSections.length})
          </button>
          {currentUnitSections.map((sec) => {
            const count = unitQuestions.filter((q) => q.sectionId === sec.id).length;
            const isActive = activeSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSectionId(sec.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border-[var(--border-main)] hover:border-[var(--accent)]'
                }`}
              >
                {sec.code} · {sec.title.split('(')[0].trim()} ({count})
              </button>
            );
          })}
        </div>
      </section>

      {/* Section-Wise Question Bank */}
      <div className="space-y-6">
        {currentUnitSections
          .filter((sec) => activeSectionId === 'all' || sec.id === activeSectionId)
          .map((sec) => {
            const secQuestions = filteredQuestions.filter((q) => q.sectionId === sec.id);
            if (secQuestions.length === 0) return null;

            return (
              <section
                key={sec.id}
                className="rounded-2xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4"
              >
                <div className="border-b border-[var(--border-subtle)] pb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[var(--accent)]">
                      Section {sec.code} · {secQuestions.length}{' '}
                      {secQuestions.length === 1 ? 'Question' : 'Questions'}
                    </div>
                    <h3 className="font-grotesk text-lg sm:text-xl font-bold text-[var(--ink-primary)] mt-0.5">
                      <RichMathText text={sec.title} />
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                      <RichMathText text={sec.subtitle} />
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {secQuestions.map((item) => (
                    <QuestionBankCard
                      key={item.id}
                      item={item}
                      forceOpen={expandAll}
                      onOpenPdf={onOpenPdf}
                    />
                  ))}
                </div>
              </section>
            );
          })}

        {filteredQuestions.length === 0 && (
          <div className="rounded-xl border border-[var(--border-main)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--ink-muted)]">
            No questions match the selected filters in this unit. Try switching to{' '}
            <button
              type="button"
              onClick={() => {
                setExamFilter('all');
                setKindFilter('all');
                setActiveSectionId('all');
              }}
              className="text-[var(--accent)] font-semibold hover:underline"
            >
              All Papers &amp; Types
            </button>
            .
          </div>
        )}
      </div>
    </div>
  );
}
