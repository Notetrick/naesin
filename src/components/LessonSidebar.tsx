import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import {
  AccentDomain,
  CurriculumUnit,
  StudyProgress,
  SubjectMeta,
  UnitId,
} from '../types/study';
import { downloadApkSourceZip } from '../utils/downloadSource';

interface LessonSidebarProps {
  subjectMeta: SubjectMeta;
  units: CurriculumUnit[];
  totalQuestions: number;
  activeUnitId: UnitId;
  onSelectUnit: (unitId: UnitId) => void;
  progress: StudyProgress;
  onResetProgress: () => void;
}

function getDomainAccentStyle(domain: AccentDomain, isActive: boolean): string {
  if (!isActive) {
    return 'bg-transparent border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/70';
  }
  switch (domain) {
    case 'ecology':
      return 'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-slate-900 dark:text-emerald-50';
    case 'biotech':
      return 'bg-sky-50/90 dark:bg-sky-950/60 border-sky-300 dark:border-sky-700 text-slate-900 dark:text-sky-50';
    case 'social':
      return 'bg-amber-50/90 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-slate-900 dark:text-amber-50';
    case 'history':
      return 'bg-orange-50/90 dark:bg-orange-950/50 border-orange-300 dark:border-orange-700 text-slate-900 dark:text-orange-50';
    case 'hanmun':
      return 'bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-slate-900 dark:text-indigo-50';
  }
}

function getDomainTextStyle(domain: AccentDomain): string {
  switch (domain) {
    case 'ecology':
      return 'text-emerald-800 dark:text-emerald-300';
    case 'biotech':
      return 'text-sky-800 dark:text-sky-300';
    case 'social':
      return 'text-amber-800 dark:text-amber-300';
    case 'history':
      return 'text-orange-800 dark:text-orange-300';
    case 'hanmun':
      return 'text-indigo-800 dark:text-indigo-300';
  }
}

export const LessonSidebar: React.FC<LessonSidebarProps> = ({
  subjectMeta,
  units,
  totalQuestions,
  activeUnitId,
  onSelectUnit,
  progress,
  onResetProgress,
}) => {
  const [downloading, setDownloading] = useState(false);

  const groupedUnits = useMemo(() => {
    const groups: { label: string; domain: AccentDomain; items: CurriculumUnit[] }[] = [];
    for (const unit of units) {
      const label = unit.groupLabel ?? '단원 목록';
      const existing = groups.find((g) => g.label === label);
      if (existing) {
        existing.items.push(unit);
      } else {
        groups.push({ label, domain: unit.accentDomain, items: [unit] });
      }
    }
    return groups;
  }, [units]);

  const completedCount = progress.completedUnitIds.length;
  const totalSolved = Object.keys(progress.solvedQuestions).length;
  const correctCount = Object.values(progress.solvedQuestions).filter((q) => q.isCorrect).length;
  const totalUnitCount = units.length;
  const completionPct = totalUnitCount > 0 ? Math.min(100, (completedCount / totalUnitCount) * 100) : 0;

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      await downloadApkSourceZip();
    } finally {
      setDownloading(false);
    }
  };

  const renderUnitButton = (unit: CurriculumUnit) => {
    const isActive = activeUnitId === unit.id;
    const isCompleted = progress.completedUnitIds.includes(unit.id);
    const accentBg = getDomainAccentStyle(unit.accentDomain, isActive);

    return (
      <button
        key={String(unit.id)}
        type="button"
        onClick={() => onSelectUnit(unit.id)}
        className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-200 ${accentBg}`}
      >
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums font-medium">
            {unit.chapterCode} · {unit.worksheetPages}
          </span>
          {isCompleted && (
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${getDomainTextStyle(unit.accentDomain)}`}
              aria-label="학습 완료"
            />
          )}
        </div>
        <div className="mt-1 text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
          {unit.title}
        </div>
      </button>
    );
  };

  return (
    <aside className="w-full lg:w-72 shrink-0">
      {/* Mobile / Narrow Preview View: Unit switcher + Prominent Download Button */}
      <div className="lg:hidden space-y-3 mb-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            <span className="font-bold text-slate-900 dark:text-slate-100">
              {subjectMeta.shortLabel} · {completedCount}/{totalUnitCount}단원
            </span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>
              풀이 {totalSolved}/{totalQuestions}문제
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              {downloading ? '준비 중...' : 'APK 전체 코드 (.zip)'}
            </button>
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              초기화
            </button>
          </div>
        </div>

        {units.length > 0 && (
          <div className="overflow-x-auto pb-1">
            <div className="flex items-center gap-2">
              {units.map((unit) => {
                const isActive = activeUnitId === unit.id;
                return (
                  <button
                    key={String(unit.id)}
                    type="button"
                    onClick={() => onSelectUnit(unit.id)}
                    className={`px-3.5 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {unit.chapterCode} · {unit.title.replace(/^\d+\.\s*/, '')}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Desktop Notebook Index Sidebar */}
      <div className="hidden lg:block sticky top-24 space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {subjectMeta.title} 진도
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
              {completedCount} / {totalUnitCount} 단원
            </span>
          </div>

          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-900 dark:bg-emerald-400 transition-all duration-200"
              style={{ width: `${completionPct}%` }}
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="text-slate-500 dark:text-slate-400">풀이 문항</div>
              <div className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {totalSolved} / {totalQuestions}문제
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">정답 / 오답</div>
              <div className="mt-0.5 text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {correctCount}맞음 · {progress.wrongQuestionIds.length}오답
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={downloading}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {downloading ? 'ZIP 파일 생성 중...' : 'APK 빌드용 전체 코드 (.zip)'}
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-5">
          {groupedUnits.length > 0 ? (
            groupedUnits.map((group) => (
              <div key={group.label}>
                <div
                  className={`px-2 pb-2 text-xs font-semibold border-b border-slate-100 dark:border-slate-800 ${getDomainTextStyle(
                    group.domain
                  )}`}
                >
                  {group.label}
                </div>
                <div className="mt-2 space-y-1">{group.items.map(renderUnitButton)}</div>
              </div>
            ))
          ) : (
            <div className="py-4 px-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed text-center">
              아직 등록된 단원이 없습니다. 자료를 올리면 여기에 단원 목차가 자동으로 표시됩니다.
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onResetProgress}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {subjectMeta.shortLabel} 기록 초기화
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
