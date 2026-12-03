import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  FileCheck2,
  FlaskConical,
  GitBranch,
  Layers,
  ListChecks,
  Maximize2,
  Shuffle,
} from 'lucide-react';
import { CurriculumUnit, OxQuestion, StudyMode, TextSegment, UnitId } from '../types/study';
import { ConceptDiagrams } from './ConceptDiagrams';

interface ConceptNoteViewProps {
  unit: CurriculumUnit;
  allUnits?: CurriculumUnit[];
  hasSimulators?: boolean;
  hideBlanks: boolean;
  onToggleHideBlanks: () => void;
  revealedBlankIds: string[];
  onToggleBlank: (blankId: string) => void;
  isCompleted: boolean;
  onToggleComplete: () => void;
  oxAnswered: Record<string, boolean>;
  onAnswerOx: (oxId: string, selectedTrue: boolean) => void;
  onNavigateMode: (mode: StudyMode) => void;
  onSelectUnit?: (unitId: UnitId) => void;
}

function getDomainTheme(domain: CurriculumUnit['accentDomain']) {
  switch (domain) {
    case 'ecology':
      return {
        blank:
          'border-emerald-300 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100/80 dark:border-emerald-700/80 dark:bg-emerald-950/60 dark:text-emerald-200 dark:hover:bg-emerald-900/70',
        complete:
          'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700',
        num: 'text-emerald-700 dark:text-emerald-400',
      };
    case 'biotech':
      return {
        blank:
          'border-sky-300 bg-sky-50/70 text-sky-900 hover:bg-sky-100/80 dark:border-sky-700/80 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/70',
        complete:
          'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-700',
        num: 'text-sky-700 dark:text-sky-400',
      };
    case 'social':
      return {
        blank:
          'border-amber-300 bg-amber-50/70 text-amber-900 hover:bg-amber-100/80 dark:border-amber-700/80 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-900/70',
        complete:
          'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700',
        num: 'text-amber-700 dark:text-amber-400',
      };
    case 'history':
      return {
        blank:
          'border-orange-300 bg-orange-50/70 text-orange-900 hover:bg-orange-100/80 dark:border-orange-700/80 dark:bg-orange-950/60 dark:text-orange-200 dark:hover:bg-orange-900/70',
        complete:
          'bg-orange-50 text-orange-800 border-orange-300 dark:bg-orange-950/60 dark:text-orange-200 dark:border-orange-700',
        num: 'text-orange-700 dark:text-orange-400',
      };
    case 'hanmun':
      return {
        blank:
          'border-indigo-300 bg-indigo-50/70 text-indigo-900 hover:bg-indigo-100/80 dark:border-indigo-700/80 dark:bg-indigo-950/60 dark:text-indigo-200 dark:hover:bg-indigo-900/70',
        complete:
          'bg-indigo-50 text-indigo-800 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-700',
        num: 'text-indigo-700 dark:text-indigo-400',
      };
  }
}

export const ConceptNoteView: React.FC<ConceptNoteViewProps> = ({
  unit,
  allUnits,
  hasSimulators = true,
  hideBlanks,
  onToggleHideBlanks,
  revealedBlankIds,
  onToggleBlank,
  isCompleted,
  onToggleComplete,
  oxAnswered,
  onAnswerOx,
  onNavigateMode,
  onSelectUnit,
}) => {
  const [expandedDeepDiveId, setExpandedDeepDiveId] = useState<string | null>(
    unit.deepDives[0]?.id ?? null
  );
  const [oxScope, setOxScope] = useState<'unit' | 'all'>('unit');
  const [oxViewMode, setOxViewMode] = useState<'drill' | 'list'>('drill');
  const [oxFilter, setOxFilter] = useState<'all' | 'review'>('all');
  const [oxRandomOrder, setOxRandomOrder] = useState<boolean>(false);
  const [oxShuffledIds, setOxShuffledIds] = useState<string[] | null>(null);
  const [oxDrillIndex, setOxDrillIndex] = useState<number>(0);
  const [sessionOxTouchedIds, setSessionOxTouchedIds] = useState<string[]>([]);
  const [isOxFullscreen, setIsOxFullscreen] = useState<boolean>(false);

  const theme = getDomainTheme(unit.accentDomain);
  const blankAccentClass = theme.blank;

  const hasMultiUnitOx = Boolean(allUnits && allUnits.length > 1);

  const scopedOxEntries = useMemo(() => {
    if (oxScope === 'all' && allUnits && allUnits.length > 0) {
      const list: { unitTitle: string; ox: OxQuestion }[] = [];
      allUnits.forEach((u) => {
        u.oxChecks.forEach((ox) => {
          list.push({ unitTitle: u.chapterCode || u.title, ox });
        });
      });
      return list;
    }
    return unit.oxChecks.map((ox) => ({
      unitTitle: unit.chapterCode || unit.title,
      ox,
    }));
  }, [oxScope, allUnits, unit]);

  const totalOxCount = scopedOxEntries.length;
  const answeredOxCount = scopedOxEntries.filter(
    (entry) => oxAnswered[entry.ox.id] !== undefined
  ).length;
  const correctOxCount = scopedOxEntries.filter(
    (entry) =>
      oxAnswered[entry.ox.id] !== undefined &&
      oxAnswered[entry.ox.id] === entry.ox.isTrue
  ).length;
  const reviewOxCount = totalOxCount - correctOxCount;

  const orderedOxEntries = useMemo(() => {
    if (oxRandomOrder && oxShuffledIds) {
      const entryMap = new Map(scopedOxEntries.map((e) => [e.ox.id, e]));
      const ordered = oxShuffledIds
        .map((id) => entryMap.get(id))
        .filter((item): item is { unitTitle: string; ox: OxQuestion } => Boolean(item));
      if (ordered.length === scopedOxEntries.length) return ordered;
    }
    return scopedOxEntries;
  }, [scopedOxEntries, oxRandomOrder, oxShuffledIds]);

  const visibleOxItems = useMemo(() => {
    if (oxFilter === 'review') {
      return orderedOxEntries.filter(
        (entry) =>
          oxAnswered[entry.ox.id] === undefined ||
          oxAnswered[entry.ox.id] !== entry.ox.isTrue ||
          sessionOxTouchedIds.includes(entry.ox.id)
      );
    }
    return orderedOxEntries;
  }, [orderedOxEntries, oxFilter, oxAnswered, sessionOxTouchedIds]);

  const safeDrillIndex = Math.min(
    oxDrillIndex,
    Math.max(0, visibleOxItems.length - 1)
  );
  const activeDrillEntry = visibleOxItems[safeDrillIndex] ?? null;

  const handleToggleOxShuffle = () => {
    if (oxRandomOrder) {
      setOxRandomOrder(false);
      setOxShuffledIds(null);
    } else {
      const ids = scopedOxEntries.map((e) => e.ox.id);
      for (let i = ids.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      setOxRandomOrder(true);
      setOxShuffledIds(ids);
    }
    setOxDrillIndex(0);
  };

  const handleAnswerOxWithSession = (oxId: string, selectedTrue: boolean) => {
    if (oxFilter === 'review') {
      setSessionOxTouchedIds((prev) =>
        prev.includes(oxId) ? prev : [...prev, oxId]
      );
    }
    onAnswerOx(oxId, selectedTrue);
  };

  useEffect(() => {
    if (!isOxFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOxFullscreen]);

  useEffect(() => {
    if (!isOxFullscreen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOxFullscreen(false);
        return;
      }
      if (!activeDrillEntry) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setOxDrillIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        setOxDrillIndex((prev) => Math.min(visibleOxItems.length - 1, prev + 1));
      } else if (e.key === '1' || e.key.toLowerCase() === 'o') {
        e.preventDefault();
        handleAnswerOxWithSession(activeDrillEntry.ox.id, true);
      } else if (e.key === '2' || e.key.toLowerCase() === 'x') {
        e.preventDefault();
        handleAnswerOxWithSession(activeDrillEntry.ox.id, false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const currentUnitIndex = useMemo(() => {
    if (!allUnits) return -1;
    return allUnits.findIndex((u) => u.id === unit.id);
  }, [allUnits, unit.id]);
  const prevUnit = currentUnitIndex > 0 && allUnits ? allUnits[currentUnitIndex - 1] : null;
  const nextUnit =
    currentUnitIndex >= 0 && allUnits && currentUnitIndex < allUnits.length - 1
      ? allUnits[currentUnitIndex + 1]
      : null;

  const renderSegments = (segments: TextSegment[]) => {
    return segments.map((seg, idx) => {
      if (seg.type === 'text') {
        return <span key={idx}>{seg.content}</span>;
      }
      if (seg.type === 'emphasis') {
        return (
          <strong key={idx} className="font-semibold text-slate-900 dark:text-slate-100">
            {seg.content}
          </strong>
        );
      }
      if (seg.type === 'note') {
        return (
          <span key={idx} className="underline decoration-amber-400 decoration-2 underline-offset-4 font-medium text-slate-900 dark:text-slate-100">
            {seg.content}
          </span>
        );
      }
      if (seg.type === 'blank') {
        const blankId = seg.id ?? `${unit.id}-b-${idx}`;
        const isRevealed = !hideBlanks || revealedBlankIds.includes(blankId);

        return (
          <button
            key={blankId}
            type="button"
            onClick={() => onToggleBlank(blankId)}
            title={seg.hint ? `힌트: ${seg.hint}` : '클릭하여 정답 확인'}
            className={`inline-flex items-center justify-center mx-0.5 px-2 py-0.5 rounded border text-sm font-semibold transition-colors duration-150 cursor-pointer align-baseline focus-visible:outline-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-200 ${
              isRevealed
                ? blankAccentClass
                : 'border-slate-300 bg-slate-100 text-slate-500 hover:bg-slate-200/80 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 min-w-[68px]'
            }`}
          >
            {isRevealed ? `( ${seg.content} )` : `( ? )`}
          </button>
        );
      }
      return null;
    });
  };

  return (
    <div className="space-y-8">
      {/* Unit Header Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
            <span>{unit.chapterCode}</span>
            <span aria-hidden="true">·</span>
            <span>{unit.textbookPages}</span>
            <span aria-hidden="true">·</span>
            <span>{unit.worksheetPages}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleHideBlanks}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                hideBlanks
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
              }`}
            >
              {hideBlanks ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {hideBlanks ? '빈칸 암기 모드 켜짐' : '프린트 빈칸 가리기'}
            </button>

            <button
              type="button"
              onClick={onToggleComplete}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isCompleted
                  ? theme.complete
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {isCompleted ? '학습 완료됨' : '학습 완료 표시'}
            </button>
          </div>
        </div>

        <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {unit.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {unit.subtitle}
        </p>

        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">이 단원의 내신 핵심 목표</div>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {unit.learningObjectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Main Notebook Sections */}
      <section className="notebook-paper border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 sm:p-8 space-y-10">
        {unit.sections.map((section, sectionIdx) => (
          <div
            key={section.id}
            className={sectionIdx > 0 ? 'pt-8 border-t border-slate-200/80 dark:border-slate-700/80' : ''}
          >
            <div className="flex items-baseline gap-3 mb-5">
              <span
                className={`font-mono text-sm font-semibold tabular-nums ${theme.num}`}
              >
                {section.number}.
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">{section.title}</h2>
            </div>

            <div className="space-y-4 text-[15px] text-slate-800 dark:text-slate-200 leading-[1.75]">
              {section.bullets.map((bullet) => (
                <div key={bullet.id} className="space-y-2">
                  <div className="flex items-start gap-2.5">
                    <span className="text-slate-400 dark:text-slate-500 select-none mt-0.5">•</span>
                    <div className="flex-1">{renderSegments(bullet.segments)}</div>
                  </div>

                  {bullet.subBullets && (
                    <div className="pl-6 space-y-2 text-[14.5px] text-slate-700 dark:text-slate-300">
                      {bullet.subBullets.map((sub) => (
                        <div key={sub.id} className="flex items-start gap-2">
                          <span className="text-slate-400 dark:text-slate-500 select-none mt-0.5">-</span>
                          <div className="flex-1">{renderSegments(sub.segments)}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {bullet.handwrittenMemo && (
                    <div className="ml-6 mt-2 p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/70 text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed">
                      <span className="font-bold mr-1.5">필기 메모:</span>
                      {bullet.handwrittenMemo}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {section.table && (
              <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200">
                  {section.table.title}
                </div>
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/70">
                      {section.table.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className={`py-3 px-4 text-xs font-bold text-slate-700 dark:text-slate-300 ${
                            hIdx === 0 ? 'w-32 sm:w-40' : ''
                          }`}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {section.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="align-top">
                        <th className="py-3.5 px-4 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 bg-slate-50/40 dark:bg-slate-800/40">
                          {row.label}
                        </th>
                        {row.cells.map((cellSegments, cIdx) => (
                          <td
                            key={cIdx}
                            className="py-3.5 px-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                          >
                            {renderSegments(cellSegments)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section.calloutBox && (
              <div className="mt-5 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200">
                <div className="font-bold text-slate-900 dark:text-slate-100 text-xs mb-1">
                  {section.calloutBox.title}
                </div>
                <div className="leading-relaxed text-slate-700 dark:text-slate-300">
                  {renderSegments(section.calloutBox.segments)}
                </div>
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Special Interactive Concept Diagram */}
      <ConceptDiagrams type={unit.specialDiagram} />

      {/* 1등급 심화 & 함정 포인트 */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-6 sm:p-8">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            내신 1등급 심화 해설 & 함정 선지 정복 (<span className="tabular-nums">{unit.deepDives.length}</span>개)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            단순 암기를 넘어 학교 시험 고난도 보기(ㄱ·ㄴ·ㄷ)와 서술형 감점 포인트를 짚어봅니다.
          </p>
        </div>

        <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
          {unit.deepDives.map((item) => {
            const isOpen = expandedDeepDiveId === item.id;
            return (
              <div key={item.id} className="py-4 first:pt-1 last:pb-1">
                <button
                  type="button"
                  onClick={() => setExpandedDeepDiveId(isOpen ? null : item.id)}
                  className="w-full text-left flex items-start justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-200 rounded"
                >
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">{item.title}</h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">{item.summary}</p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0 mt-0.5">
                    {isOpen ? '접기' : '자세히 보기'}
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-4 space-y-3 pl-1">
                    <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {item.details.map((detail, dIdx) => (
                        <li key={dIdx} className="flex items-start gap-2.5">
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-1">•</span>
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="p-3.5 rounded-lg bg-rose-50/70 dark:bg-rose-950/45 border border-rose-200 dark:border-rose-800/70 text-xs sm:text-sm text-rose-950 dark:text-rose-200 leading-relaxed">
                      <span className="font-bold mr-1.5">시험 함정 주의:</span>
                      {item.examTrap}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Instant OX Concept Check (Interactive Drill + Full List) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl p-5 sm:p-8 space-y-5">
        <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                개념 완전 정복 OX 퀴즈 ({totalOxCount}문항)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                헷갈리는 개념과 시험 함정 선지를 1문항씩 빠르게 또는 전체 목록으로 완벽히 점검하세요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800">
                풀이 {answeredOxCount}/{totalOxCount} · 정답 {correctOxCount}
              </span>
              {hasMultiUnitOx && (
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setOxScope('unit');
                      setOxDrillIndex(0);
                      setSessionOxTouchedIds([]);
                    }}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      oxScope === 'unit'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    현재 단원 ({unit.oxChecks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOxScope('all');
                      setOxDrillIndex(0);
                      setSessionOxTouchedIds([]);
                    }}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      oxScope === 'all'
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-900'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    전체 단원 몰아풀기 (
                    {allUnits?.reduce((acc, u) => acc + u.oxChecks.length, 0) ?? totalOxCount})
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setOxViewMode('drill')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    oxViewMode === 'drill'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  집중 OX 드릴 (1문항씩)
                </button>
                <button
                  type="button"
                  onClick={() => setOxViewMode('list')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    oxViewMode === 'list'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  전체 목록 보기
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleOxShuffle}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  oxRandomOrder
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" />
                {oxRandomOrder ? '랜덤 섞기 중' : '순서 섞기'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setOxFilter('all');
                    setOxDrillIndex(0);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    oxFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  전체 ({totalOxCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOxFilter('review');
                    setOxDrillIndex(0);
                    setSessionOxTouchedIds([]);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    oxFilter === 'review'
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  안 푼·오답 ({reviewOxCount})
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOxViewMode('drill');
                  setIsOxFullscreen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                전체화면 집중 드릴
              </button>
            </div>
          </div>
        </div>

        {visibleOxItems.length === 0 ? (
          <div className="p-6 rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/40 text-center space-y-2">
            <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              선택한 범위의 OX {totalOxCount}문항을 모두 정답으로 마쳤습니다!
            </div>
            <button
              type="button"
              onClick={() => {
                setOxFilter('all');
                setOxDrillIndex(0);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
            >
              전체 문항 다시 보기
            </button>
          </div>
        ) : oxViewMode === 'drill' && activeDrillEntry ? (
          (() => {
            const ox = activeDrillEntry.ox;
            const userChoice = oxAnswered[ox.id];
            const hasAnswered = userChoice !== undefined;
            const isCorrect = hasAnswered && userChoice === ox.isTrue;
            const progressPct = Math.round(
              ((safeDrillIndex + 1) / visibleOxItems.length) * 100
            );

            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{activeDrillEntry.unitTitle}</span>
                  <span>
                    {safeDrillIndex + 1} / {visibleOxItems.length}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-slate-900 dark:bg-slate-200 transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Tablet+ Left/Right Side Rails flanking the OX card */}
                <div className="flex items-stretch gap-2.5 sm:gap-4">
                  <button
                    type="button"
                    disabled={safeDrillIndex === 0}
                    onClick={() => setOxDrillIndex((prev) => Math.max(0, prev - 1))}
                    aria-label="이전 문제"
                    className="hidden sm:flex w-20 md:w-24 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:border-slate-300 active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-6 h-6" />
                    <span className="text-xs sm:text-sm font-bold">이전</span>
                  </button>

                  <div className="flex-1 min-w-0 p-5 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 space-y-5">
                    <div className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 leading-relaxed break-keep">
                      <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                        Q{safeDrillIndex + 1}.
                      </span>
                      {ox.statement}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => handleAnswerOxWithSession(ox.id, true)}
                        className={`py-4 rounded-xl border text-lg sm:text-xl font-bold transition-all cursor-pointer ${
                          hasAnswered && userChoice === true
                            ? ox.isTrue
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-rose-600 text-white border-rose-600 shadow-sm'
                            : hasAnswered && ox.isTrue
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                              : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        O (맞다)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAnswerOxWithSession(ox.id, false)}
                        className={`py-4 rounded-xl border text-lg sm:text-xl font-bold transition-all cursor-pointer ${
                          hasAnswered && userChoice === false
                            ? !ox.isTrue
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                              : 'bg-rose-600 text-white border-rose-600 shadow-sm'
                            : hasAnswered && !ox.isTrue
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                              : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        X (틀리다)
                      </button>
                    </div>

                    {hasAnswered && (
                      <div
                        className={`p-4 rounded-xl text-xs sm:text-sm leading-relaxed border ${
                          isCorrect
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/50 dark:border-emerald-800/70 dark:text-emerald-200'
                            : 'bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/50 dark:border-rose-800/70 dark:text-rose-200'
                        }`}
                      >
                        <span className="font-bold mr-1.5">
                          {isCorrect
                            ? '정답입니다.'
                            : `오답입니다 (정답: ${ox.isTrue ? 'O' : 'X'}).`}
                        </span>
                        {ox.explanation}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={safeDrillIndex >= visibleOxItems.length - 1}
                    onClick={() =>
                      setOxDrillIndex((prev) =>
                        Math.min(visibleOxItems.length - 1, prev + 1)
                      )
                    }
                    aria-label="다음 문제"
                    className="hidden sm:flex w-20 md:w-24 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRight className="w-6 h-6" />
                    <span className="text-xs sm:text-sm font-bold">다음</span>
                  </button>
                </div>

                {/* Mobile Bottom Navigation */}
                <div className="flex sm:hidden items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={safeDrillIndex === 0}
                    onClick={() => setOxDrillIndex((prev) => Math.max(0, prev - 1))}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    이전 문제
                  </button>
                  <button
                    type="button"
                    disabled={safeDrillIndex >= visibleOxItems.length - 1}
                    onClick={() =>
                      setOxDrillIndex((prev) =>
                        Math.min(visibleOxItems.length - 1, prev + 1)
                      )
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    다음 문제
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="space-y-3.5">
            {visibleOxItems.map((entry, idx) => {
              const ox = entry.ox;
              const userChoice = oxAnswered[ox.id];
              const hasAnswered = userChoice !== undefined;
              const isCorrect = hasAnswered && userChoice === ox.isTrue;

              return (
                <div
                  key={ox.id}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                      {oxScope === 'all' && (
                        <span className="inline-block mr-2 px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200">
                          {entry.unitTitle}
                        </span>
                      )}
                      <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-2 tabular-nums">
                        Q{idx + 1}.
                      </span>
                      {ox.statement}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAnswerOxWithSession(ox.id, true)}
                        className={`w-11 h-10 rounded-lg border text-sm font-bold transition-colors cursor-pointer ${
                          hasAnswered && userChoice === true
                            ? ox.isTrue
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        O
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAnswerOxWithSession(ox.id, false)}
                        className={`w-11 h-10 rounded-lg border text-sm font-bold transition-colors cursor-pointer ${
                          hasAnswered && userChoice === false
                            ? !ox.isTrue
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        X
                      </button>
                    </div>
                  </div>

                  {hasAnswered && (
                    <div
                      className={`p-3 rounded-lg text-xs sm:text-sm leading-relaxed border ${
                        isCorrect
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950 dark:bg-emerald-950/50 dark:border-emerald-800/70 dark:text-emerald-200'
                          : 'bg-rose-50/80 border-rose-200 text-rose-950 dark:bg-rose-950/50 dark:border-rose-800/70 dark:text-rose-200'
                      }`}
                    >
                      <span className="font-bold mr-1.5">
                        {isCorrect
                          ? '정답입니다.'
                          : `오답입니다 (정답: ${ox.isTrue ? 'O' : 'X'}).`}
                      </span>
                      {ox.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Next Step Action Strip & Unit Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap items-center gap-2.5">
          {hasSimulators && (
            <button
              type="button"
              onClick={() => onNavigateMode('simulators')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <FlaskConical className="w-4 h-4" />
              {unit.accentDomain === 'history'
                ? '연표·정부 비교 탐구실'
                : '실험 시뮬레이터로 원리 확인하기'}
            </button>
          )}
          {unit.accentDomain === 'history' && (
            <button
              type="button"
              onClick={() => onNavigateMode('history-flow')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-orange-300 dark:border-orange-800/70 bg-orange-50/70 dark:bg-orange-950/40 text-sm font-semibold text-orange-950 dark:text-orange-200 hover:bg-orange-100/70 dark:hover:bg-orange-900/50 transition-colors cursor-pointer"
            >
              <GitBranch className="w-4 h-4" />
              사건 흐름 트리 열기
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onNavigateMode('practice')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-900 dark:bg-slate-100 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors cursor-pointer"
        >
          <FileCheck2 className="w-4 h-4" />
          {unit.chapterCode} 내신 실전 문제 풀기
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {onSelectUnit && (prevUnit || nextUnit) && (
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          {prevUnit ? (
            <button
              type="button"
              onClick={() => {
                onSelectUnit(prevUnit.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center justify-start gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">이전 단원</div>
                <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {prevUnit.chapterCode} · {prevUnit.title}
                </div>
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextUnit ? (
            <button
              type="button"
              onClick={() => {
                onSelectUnit(nextUnit.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center justify-end gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-right transition-colors cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">다음 단원</div>
                <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {nextUnit.chapterCode} · {nextUnit.title}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            </button>
          ) : (
            <div />
          )}
        </div>
      )}

      {/* Zero-Scroll Fullscreen OX Focus Drill Overlay */}
      {isOxFullscreen && (
        <div
          className="fixed inset-0 z-50 h-dvh w-full max-w-full overflow-hidden overscroll-none bg-[#F5F4F0] dark:bg-slate-950 flex flex-col select-none"
          role="dialog"
          aria-modal="true"
          aria-label="OX 전체화면 집중 드릴"
        >
          <header className="shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-2.5 sm:px-6 h-12 sm:h-13 flex items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setIsOxFullscreen(false)}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>나가기</span>
              </button>
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                {oxScope === 'all' ? '전체 단원 개념 OX' : `${unit.chapterCode} 개념 OX`} · 정답 {correctOxCount}/{totalOxCount}
              </div>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {hasMultiUnitOx && (
                <button
                  type="button"
                  onClick={() => {
                    setOxScope((prev) => (prev === 'unit' ? 'all' : 'unit'));
                    setOxDrillIndex(0);
                    setSessionOxTouchedIds([]);
                  }}
                  className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    oxScope === 'all'
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
                  }`}
                >
                  {oxScope === 'all' ? '전체단원' : '현재단원'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setOxFilter((prev) => (prev === 'all' ? 'review' : 'all'));
                  setOxDrillIndex(0);
                  setSessionOxTouchedIds([]);
                }}
                className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  oxFilter === 'review'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
                }`}
              >
                미정복 ({reviewOxCount})
              </button>
              <button
                type="button"
                onClick={handleToggleOxShuffle}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  oxRandomOrder
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-700'
                }`}
              >
                <Shuffle className="w-3 h-3" />
                <span className="hidden sm:inline">{oxRandomOrder ? '랜덤중' : '섞기'}</span>
              </button>
            </div>
          </header>

          {visibleOxItems.length > 0 && activeDrillEntry && (
            <div className="shrink-0 px-3 sm:px-6 pt-2 pb-1 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                <span className="truncate">{activeDrillEntry.unitTitle}</span>
                <span className="font-bold text-slate-900 dark:text-slate-100 shrink-0">
                  {safeDrillIndex + 1} / {visibleOxItems.length}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-slate-900 dark:bg-slate-200 transition-all duration-200"
                  style={{
                    width: `${Math.round(((safeDrillIndex + 1) / visibleOxItems.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="flex-1 min-h-0 w-full px-2 sm:px-5 py-2 flex items-stretch gap-2.5 sm:gap-4">
            {visibleOxItems.length === 0 || !activeDrillEntry ? (
              <div className="m-auto w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center space-y-4">
                <div className="text-lg font-bold text-emerald-900 dark:text-emerald-300">
                  선택한 범위의 OX {totalOxCount}문항을 모두 맞혔습니다!
                </div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOxFilter('all');
                      setOxDrillIndex(0);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs sm:text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white cursor-pointer"
                  >
                    전체 문항 보기
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOxFullscreen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    개념 노트로
                  </button>
                </div>
              </div>
            ) : (() => {
              const ox = activeDrillEntry.ox;
              const userChoice = oxAnswered[ox.id];
              const hasAnswered = userChoice !== undefined;
              const isCorrect = hasAnswered && userChoice === ox.isTrue;

              return (
                <>
                  <button
                    type="button"
                    disabled={safeDrillIndex === 0}
                    onClick={() => setOxDrillIndex((prev) => Math.max(0, prev - 1))}
                    aria-label="이전 문제"
                    className="hidden sm:flex w-20 md:w-24 lg:w-28 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <ArrowLeft className="w-7 h-7" />
                    <span className="text-xs sm:text-sm font-bold">이전</span>
                  </button>

                  <div className="flex-1 min-w-0 h-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm p-5 sm:p-8 flex flex-col justify-between overflow-y-auto">
                    <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
                      <span className="font-mono">Q{safeDrillIndex + 1}</span>
                      <span>키보드 O / X · 좌우 화살표 지원</span>
                    </div>

                    <div className="my-auto py-4 space-y-5">
                      <div className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-slate-100 leading-relaxed break-keep text-center max-w-3xl mx-auto">
                        {ox.statement}
                      </div>

                      {hasAnswered && (
                        <div
                          className={`p-4 sm:p-5 rounded-xl text-xs sm:text-sm leading-relaxed border max-w-3xl mx-auto ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-950 dark:bg-emerald-950/50 dark:border-emerald-800/70 dark:text-emerald-200'
                              : 'bg-rose-50 border-rose-200 text-rose-950 dark:bg-rose-950/50 dark:border-rose-800/70 dark:text-rose-200'
                          }`}
                        >
                          <span className="font-bold mr-1.5">
                            {isCorrect
                              ? '정답입니다.'
                              : `오답입니다 (정답: ${ox.isTrue ? 'O' : 'X'}).`}
                          </span>
                          {ox.explanation}
                        </div>
                      )}
                    </div>

                    <div className="text-center text-xs text-slate-400 dark:text-slate-500">
                      {hasAnswered ? '해설을 확인한 뒤 다음 문제로 넘기세요' : '아래 O 또는 X를 선택하세요'}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={safeDrillIndex >= visibleOxItems.length - 1}
                    onClick={() =>
                      setOxDrillIndex((prev) =>
                        Math.min(visibleOxItems.length - 1, prev + 1)
                      )
                    }
                    aria-label="다음 문제"
                    className="hidden sm:flex w-20 md:w-24 lg:w-28 shrink-0 rounded-2xl border border-slate-200 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] disabled:opacity-35 disabled:cursor-not-allowed transition-all flex-col items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <ArrowRight className="w-7 h-7" />
                    <span className="text-xs sm:text-sm font-bold">다음</span>
                  </button>
                </>
              );
            })()}
          </div>

          {visibleOxItems.length > 0 && activeDrillEntry && (
            <footer className="shrink-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 sm:px-6 py-2.5">
              {(() => {
                const ox = activeDrillEntry.ox;
                const userChoice = oxAnswered[ox.id];
                const hasAnswered = userChoice !== undefined;
                return (
                  <div className="flex items-center gap-2 sm:gap-3 max-w-4xl mx-auto">
                    <button
                      type="button"
                      disabled={safeDrillIndex === 0}
                      onClick={() => setOxDrillIndex((prev) => Math.max(0, prev - 1))}
                      className="sm:hidden py-3 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAnswerOxWithSession(ox.id, true)}
                      className={`flex-1 py-3 rounded-xl border text-base sm:text-lg font-bold transition-all cursor-pointer ${
                        hasAnswered && userChoice === true
                          ? ox.isTrue
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-600 text-white border-rose-600'
                          : hasAnswered && ox.isTrue
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                            : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700'
                      }`}
                    >
                      O (맞다)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAnswerOxWithSession(ox.id, false)}
                      className={`flex-1 py-3 rounded-xl border text-base sm:text-lg font-bold transition-all cursor-pointer ${
                        hasAnswered && userChoice === false
                          ? !ox.isTrue
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-600 text-white border-rose-600'
                          : hasAnswered && !ox.isTrue
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700'
                            : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700'
                      }`}
                    >
                      X (틀리다)
                    </button>
                    <button
                      type="button"
                      disabled={safeDrillIndex >= visibleOxItems.length - 1}
                      onClick={() =>
                        setOxDrillIndex((prev) =>
                          Math.min(visibleOxItems.length - 1, prev + 1)
                        )
                      }
                      className="sm:hidden py-3 px-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })()}
            </footer>
          )}
        </div>
      )}
    </div>
  );
};
